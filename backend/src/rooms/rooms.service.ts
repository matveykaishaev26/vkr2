import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { rooms, wards } from '../db/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class RoomsService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  async findAll() {
    return await this.database
      .select({
        id: rooms.id,
        wardId: rooms.wardId,
        roomNumber: rooms.roomNumber,
        bedsCount: rooms.bedsCount,
        currentType: rooms.currentType,
        zoneId: rooms.zoneId,
        ward: wards,
      })
      .from(rooms)
      .leftJoin(wards, eq(rooms.wardId, wards.id));
  }

  async findOne(id: number) {
    const result = await this.database.select().from(rooms).where(eq(rooms.id, id));
    return result[0] || null;
  }

  async create(data: {
    wardId: number;
    roomNumber: string;
    bedsCount: number;
    currentType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    zoneId?: number;
  }) {
    const result = await this.database.insert(rooms).values(data).returning();
    return result[0];
  }

  async update(id: number, data: Partial<{
    wardId: number;
    roomNumber: string;
    bedsCount: number;
    currentType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    zoneId: number | null;
  }>) {
    const result = await this.database
      .update(rooms)
      .set(data)
      .where(eq(rooms.id, id))
      .returning();
    return result[0] || null;
  }

  async delete(id: number) {
    await this.database.delete(rooms).where(eq(rooms.id, id));
    return { success: true };
  }
}
