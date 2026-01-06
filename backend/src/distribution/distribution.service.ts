import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { patients, beds, rooms, wards, assignments, repurposingLog } from '../db/schema';
import { eq, and, isNull } from 'drizzle-orm';

type Severity = 'T1' | 'T2' | 'T3';
type BedType = 'standard' | 'ICU' | 'oxygen' | 'monitoring';
type RoomType = 'standard' | 'ICU' | 'oxygen' | 'monitoring';

@Injectable()
export class DistributionService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  // Приоритеты: T3 > T2 > T1
  private getPriority(severity: Severity): number {
    return severity === 'T3' ? 3 : severity === 'T2' ? 2 : 1;
  }

  // Определение требуемого типа койки по тяжести
  private getRequiredBedTypes(severity: Severity): BedType[] {
    switch (severity) {
      case 'T3':
        return ['ICU', 'monitoring'];
      case 'T2':
        return ['oxygen', 'monitoring', 'ICU'];
      case 'T1':
        return ['standard', 'oxygen', 'monitoring', 'ICU'];
      default:
        return ['standard'];
    }
  }

  // Определение требуемого типа палаты по тяжести
  private getRequiredRoomType(severity: Severity): RoomType {
    switch (severity) {
      case 'T3':
        return 'ICU';
      case 'T2':
        return 'oxygen';
      case 'T1':
        return 'standard';
      default:
        return 'standard';
    }
  }

  // Поиск свободной койки подходящего типа
  private async findFreeBed(severity: Severity, zoneId?: number): Promise<any> {
    const requiredTypes = this.getRequiredBedTypes(severity);
    
    let query = this.database
      .select()
      .from(beds)
      .where(eq(beds.status, 'free'));

    const allBeds = await query;
    const suitableBeds = allBeds.filter(bed => requiredTypes.includes(bed.bedType as BedType));

    if (zoneId) {
      // Если указана зона, ищем койки в этой зоне
      const bedsInZone = await this.database
        .select({
          bed: beds,
          room: rooms,
        })
        .from(beds)
        .leftJoin(rooms, eq(beds.roomId, rooms.id))
        .where(and(eq(beds.status, 'free'), eq(rooms.zoneId, zoneId)));

      const suitableInZone = bedsInZone
        .filter(item => requiredTypes.includes(item.bed.bedType as BedType))
        .map(item => item.bed);

      if (suitableInZone.length > 0) {
        return suitableInZone[0];
      }
    }

    return suitableBeds[0] || null;
  }

  // Перепрофилирование палаты
  private async repurposeRoom(
    roomId: number,
    newType: RoomType,
    newZoneId?: number,
  ): Promise<void> {
    const room = await this.database
      .select()
      .from(rooms)
      .where(eq(rooms.id, roomId))
      .then(rooms => rooms[0]);

    if (!room) return;

    const oldType = room.currentType as RoomType;
    const oldZoneId = room.zoneId;

    // Обновляем тип палаты
    await this.database
      .update(rooms)
      .set({
        currentType: newType,
        zoneId: newZoneId || oldZoneId,
      })
      .where(eq(rooms.id, roomId));

    // Обновляем тип отделения, если нужно
    const ward = await this.database
      .select()
      .from(wards)
      .where(eq(wards.id, room.wardId))
      .then(wards => wards[0]);

    if (ward && ward.currentType !== newType) {
      await this.database
        .update(wards)
        .set({ currentType: newType })
        .where(eq(wards.id, room.wardId));

      // Логируем перепрофилирование отделения
      await this.database.insert(repurposingLog).values({
        wardId: ward.id,
        roomId: null,
        oldType: ward.currentType as RoomType,
        newType: newType,
        oldZoneId: ward.zoneId,
        newZoneId: newZoneId || ward.zoneId,
        startDate: new Date(),
      });
    }

    // Логируем перепрофилирование палаты
    await this.database.insert(repurposingLog).values({
      wardId: ward?.id || null,
      roomId: roomId,
      oldType: oldType,
      newType: newType,
      oldZoneId: oldZoneId,
      newZoneId: newZoneId || oldZoneId,
      startDate: new Date(),
    });
  }

  // Перепрофилирование койки (через перепрофилирование палаты)
  private async repurposeBedForPatient(bed: any, severity: Severity): Promise<void> {
    const room = await this.database
      .select()
      .from(rooms)
      .where(eq(rooms.id, bed.roomId))
      .then(rooms => rooms[0]);

    if (!room) return;

    const requiredRoomType = this.getRequiredRoomType(severity);
    
    if (room.currentType !== requiredRoomType) {
      await this.repurposeRoom(room.id, requiredRoomType);
    }
  }

  // Основной алгоритм распределения
  async assignPatients(): Promise<{
    assigned: number;
    failed: number;
    details: Array<{ patientId: number; bedId: number | null; success: boolean; reason?: string }>;
  }> {
    // Получаем всех пациентов без активных назначений
    const allPatients = await this.database.select().from(patients);
    const activeAssignments = await this.database
      .select()
      .from(assignments)
      .where(eq(assignments.status, 'active'));

    const assignedPatientIds = new Set(activeAssignments.map(a => a.patientId));
    const unassignedPatients = allPatients.filter(p => !assignedPatientIds.has(p.id));

    // Сортируем по приоритету (T3 → T2 → T1)
    const sortedPatients = unassignedPatients.sort((a, b) => {
      const priorityA = this.getPriority(a.severity as Severity);
      const priorityB = this.getPriority(b.severity as Severity);
      return priorityB - priorityA;
    });

    const results: Array<{ patientId: number; bedId: number | null; success: boolean; reason?: string }> = [];
    let assigned = 0;
    let failed = 0;

    for (const patient of sortedPatients) {
      const severity = patient.severity as Severity;
      
      // Ищем свободную койку
      let freeBed = await this.findFreeBed(severity);

      // Если не нашли подходящую койку, пытаемся перепрофилировать
      if (!freeBed) {
        // Ищем любую свободную койку
        const anyFreeBed = await this.database
          .select()
          .from(beds)
          .where(eq(beds.status, 'free'))
          .then(beds => beds[0]);

        if (anyFreeBed) {
          // Перепрофилируем палату под нужный тип
          await this.repurposeBedForPatient(anyFreeBed, severity);
          freeBed = anyFreeBed;
        }
      }

      if (freeBed) {
        // Назначаем пациента на койку
        await this.database.insert(assignments).values({
          patientId: patient.id,
          bedId: freeBed.id,
          startDate: new Date(),
          status: 'active',
        });

        // Обновляем статус койки
        await this.database
          .update(beds)
          .set({ status: 'occupied' })
          .where(eq(beds.id, freeBed.id));

        assigned++;
        results.push({
          patientId: patient.id,
          bedId: freeBed.id,
          success: true,
        });
      } else {
        failed++;
        results.push({
          patientId: patient.id,
          bedId: null,
          success: false,
          reason: 'Нет свободных коек',
        });
      }
    }

    return { assigned, failed, details: results };
  }

  // Получение статистики распределения
  async getStatistics() {
    const allPatients = await this.database.select().from(patients);
    const activeAssignments = await this.database
      .select()
      .from(assignments)
      .where(eq(assignments.status, 'active'));

    const stats = {
      total: allPatients.length,
      assigned: activeAssignments.length,
      unassigned: allPatients.length - activeAssignments.length,
      bySeverity: {
        T1: { total: 0, assigned: 0 },
        T2: { total: 0, assigned: 0 },
        T3: { total: 0, assigned: 0 },
      },
    };

    allPatients.forEach(p => {
      stats.bySeverity[p.severity as Severity].total++;
    });

    activeAssignments.forEach(a => {
      const patient = allPatients.find(p => p.id === a.patientId);
      if (patient) {
        stats.bySeverity[patient.severity as Severity].assigned++;
      }
    });

    return stats;
  }
}
