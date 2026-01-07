import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { beds, rooms, wards } from '../db/schema';
import { eq, sql } from 'drizzle-orm';

@Injectable()
export class BedsService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  async findAll() {
    return await this.database
      .select({
        id: beds.id,
        roomId: beds.roomId,
        bedNumber: beds.bedNumber,
        bedType: beds.bedType,
        status: beds.status,
        room: rooms,
        ward: wards,
      })
      .from(beds)
      .leftJoin(rooms, eq(beds.roomId, rooms.id))
      .leftJoin(wards, eq(rooms.wardId, wards.id));
  }

  async findAllPaginated(page = 1, limit = 10) {
    const safePage = page < 1 ? 1 : page;
    const safeLimit = limit < 1 ? 10 : limit;
    const offset = (safePage - 1) * safeLimit;

    const totalResult = await this.database
      .select({ count: sql<number>`count(*)` })
      .from(beds);
    const total = Number(totalResult[0]?.count ?? 0);

    const data = await this.database
      .select({
        id: beds.id,
        roomId: beds.roomId,
        bedNumber: beds.bedNumber,
        bedType: beds.bedType,
        status: beds.status,
        room: rooms,
        ward: wards,
      })
      .from(beds)
      .leftJoin(rooms, eq(beds.roomId, rooms.id))
      .leftJoin(wards, eq(rooms.wardId, wards.id))
      .limit(safeLimit)
      .offset(offset);

    return {
      data,
      page: safePage,
      limit: safeLimit,
      total,
    };
  }

  async findOne(id: number) {
    const result = await this.database.select().from(beds).where(eq(beds.id, id));
    return result[0] || null;
  }

  async findFree(severity: 'T1' | 'T2' | 'T3') {
    // T3 требует ICU или monitoring
    // T2 требует oxygen или monitoring
    // T1 может использовать standard
    const requiredTypes = severity === 'T3' 
      ? ['ICU', 'monitoring']
      : severity === 'T2'
      ? ['oxygen', 'monitoring', 'ICU']
      : ['standard', 'oxygen', 'monitoring', 'ICU'];

    return await this.database
      .select()
      .from(beds)
      .where(eq(beds.status, 'free'))
      .then(beds => beds.filter(bed => requiredTypes.includes(bed.bedType)));
  }

  async create(data: {
    roomId: number;
    bedNumber: string;
    bedType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    status?: 'free' | 'occupied' | 'maintenance';
  }) {
    const result = await this.database.insert(beds).values(data).returning();
    return result[0];
  }

  async update(id: number, data: Partial<{
    roomId: number;
    bedNumber: string;
    bedType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    status: 'free' | 'occupied' | 'maintenance';
  }>) {
    const result = await this.database
      .update(beds)
      .set(data)
      .where(eq(beds.id, id))
      .returning();
    return result[0] || null;
  }

  async delete(id: number) {
    await this.database.delete(beds).where(eq(beds.id, id));
    return { success: true };
  }
}
