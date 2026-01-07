import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { wards, hospitals } from '../db/schema';
import { eq, sql } from 'drizzle-orm';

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

  async findAllPaginated(page = 1, limit = 10) {
    const safePage = page < 1 ? 1 : page;
    const safeLimit = limit < 1 ? 10 : limit;
    const offset = (safePage - 1) * safeLimit;

    const totalResult = await this.database
      .select({ count: sql<number>`count(*)` })
      .from(wards);
    const total = Number(totalResult[0]?.count ?? 0);

    const data = await this.database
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
      .leftJoin(hospitals, eq(wards.hospitalId, hospitals.id))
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
