import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { patients, beds, rooms, wards, assignments, hospitals, zones, repurposingLog } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import * as ExcelJS from 'exceljs';

@Injectable()
export class ReportsService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  async generateExcelReport(): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    
    // Лист 1: Загрузка коек
    const bedsSheet = workbook.addWorksheet('Загрузка коек');
    bedsSheet.columns = [
      { header: 'ID койки', key: 'id', width: 10 },
      { header: 'Номер койки', key: 'bedNumber', width: 15 },
      { header: 'Тип койки', key: 'bedType', width: 15 },
      { header: 'Статус', key: 'status', width: 15 },
      { header: 'Палата', key: 'roomNumber', width: 15 },
      { header: 'Отделение', key: 'wardName', width: 20 },
      { header: 'Больница', key: 'hospitalName', width: 20 },
    ];

    const allBeds = await this.database
      .select({
        bed: beds,
        room: rooms,
        ward: wards,
        hospital: hospitals,
      })
      .from(beds)
      .leftJoin(rooms, eq(beds.roomId, rooms.id))
      .leftJoin(wards, eq(rooms.wardId, wards.id))
      .leftJoin(hospitals, eq(wards.hospitalId, hospitals.id));

    allBeds.forEach(item => {
      bedsSheet.addRow({
        id: item.bed.id,
        bedNumber: item.bed.bedNumber,
        bedType: item.bed.bedType,
        status: item.bed.status,
        roomNumber: item.room?.roomNumber || '-',
        wardName: item.ward?.name || '-',
        hospitalName: item.hospital?.name || '-',
      });
    });

    // Лист 2: Загрузка отделений
    const wardsSheet = workbook.addWorksheet('Загрузка отделений');
    wardsSheet.columns = [
      { header: 'ID отделения', key: 'id', width: 15 },
      { header: 'Название', key: 'name', width: 25 },
      { header: 'Тип по умолчанию', key: 'typeDefault', width: 20 },
      { header: 'Текущий тип', key: 'currentType', width: 20 },
      { header: 'Больница', key: 'hospitalName', width: 20 },
      { header: 'Зона', key: 'zoneName', width: 15 },
    ];

    const allWards = await this.database
      .select({
        ward: wards,
        hospital: hospitals,
        zone: zones,
      })
      .from(wards)
      .leftJoin(hospitals, eq(wards.hospitalId, hospitals.id))
      .leftJoin(zones, eq(wards.zoneId, zones.id));

    allWards.forEach(item => {
      wardsSheet.addRow({
        id: item.ward.id,
        name: item.ward.name,
        typeDefault: item.ward.typeDefault,
        currentType: item.ward.currentType,
        hospitalName: item.hospital?.name || '-',
        zoneName: item.zone?.name || '-',
      });
    });

    // Лист 3: Распределение пациентов по T1/T2/T3
    const patientsSheet = workbook.addWorksheet('Распределение пациентов');
    patientsSheet.columns = [
      { header: 'ID пациента', key: 'id', width: 15 },
      { header: 'СНИЛС', key: 'snils', width: 15 },
      { header: 'Фамилия', key: 'surname', width: 20 },
      { header: 'Имя', key: 'name', width: 20 },
      { header: 'Отчество', key: 'patronymic', width: 20 },
      { header: 'Тяжесть', key: 'severity', width: 15 },
      { header: 'Дата поступления', key: 'admissionDate', width: 20 },
      { header: 'Дата выписки', key: 'dischargeDate', width: 20 },
      { header: 'Назначена койка', key: 'assignedBed', width: 15 },
      { header: 'Номер койки', key: 'bedNumber', width: 15 },
    ];

    const allPatients = await this.database.select().from(patients);
    const activeAssignments = await this.database
      .select()
      .from(assignments)
      .where(eq(assignments.status, 'active'));

    const assignmentMap = new Map(activeAssignments.map(a => [a.patientId, a.bedId]));

    for (const patient of allPatients) {
      const bedId = assignmentMap.get(patient.id);
      let bedNumber = '-';
      
      if (bedId) {
        const bed = await this.database
          .select()
          .from(beds)
          .where(eq(beds.id, bedId))
          .then(beds => beds[0]);
        bedNumber = bed?.bedNumber || '-';
      }

      patientsSheet.addRow({
        id: patient.id,
        snils: patient.snils,
        surname: patient.surname,
        name: patient.name,
        patronymic: patient.patronymic || '-',
        severity: patient.severity,
        admissionDate: patient.admissionDate,
        dischargeDate: patient.dischargeDate || '-',
        assignedBed: bedId ? 'Да' : 'Нет',
        bedNumber: bedNumber,
      });
    }

    // Статистика по тяжести
    const statsSheet = workbook.addWorksheet('Статистика');
    statsSheet.columns = [
      { header: 'Тяжесть', key: 'severity', width: 15 },
      { header: 'Всего', key: 'total', width: 15 },
      { header: 'Назначено', key: 'assigned', width: 15 },
      { header: 'Не назначено', key: 'unassigned', width: 15 },
    ];

    const stats = {
      T1: { total: 0, assigned: 0 },
      T2: { total: 0, assigned: 0 },
      T3: { total: 0, assigned: 0 },
    };

    allPatients.forEach(p => {
      stats[p.severity as 'T1' | 'T2' | 'T3'].total++;
      if (assignmentMap.has(p.id)) {
        stats[p.severity as 'T1' | 'T2' | 'T3'].assigned++;
      }
    });

    ['T1', 'T2', 'T3'].forEach(severity => {
      const stat = stats[severity as 'T1' | 'T2' | 'T3'];
      statsSheet.addRow({
        severity,
        total: stat.total,
        assigned: stat.assigned,
        unassigned: stat.total - stat.assigned,
      });
    });

    // Генерируем буфер
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }
}
