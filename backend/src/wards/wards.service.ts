import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { wards, hospitals } from '../db/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class WardsService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  async findAll() {
    return await this.database
      .select({
        id: wards.id,
        hospitalId: wards.hospitalId,
        name: wards.name,
        typeDefault: wards.typeDefault,
        currentType: wards.currentType,
        zoneId: wards.zoneId,
        hospital: hospitals,
      })
      .from(wards)
      .leftJoin(hospitals, eq(wards.hospitalId, hospitals.id));
  }

  async findOne(id: number) {
    const result = await this.database.select().from(wards).where(eq(wards.id, id));
    return result[0] || null;
  }

  async create(data: {
    hospitalId: number;
    name: string;
    typeDefault: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    currentType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    zoneId?: number;
  }) {
    const result = await this.database.insert(wards).values(data).returning();
    return result[0];
  }

  async update(id: number, data: Partial<{
    hospitalId: number;
    name: string;
    typeDefault: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    currentType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    zoneId: number | null;
  }>) {
    const result = await this.database
      .update(wards)
      .set(data)
      .where(eq(wards.id, id))
      .returning();
    return result[0] || null;
  }

  async delete(id: number) {
    await this.database.delete(wards).where(eq(wards.id, id));
    return { success: true };
  }
}
