import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { hospitals } from '../db/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class HospitalsService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  async findAll() {
    return await this.database.select().from(hospitals);
  }

  async findOne(id: number) {
    const result = await this.database.select().from(hospitals).where(eq(hospitals.id, id));
    return result[0] || null;
  }

  async create(data: { name: string }) {
    const result = await this.database.insert(hospitals).values(data).returning();
    return result[0];
  }

  async update(id: number, data: Partial<{ name: string }>) {
    const result = await this.database
      .update(hospitals)
      .set(data)
      .where(eq(hospitals.id, id))
      .returning();
    return result[0] || null;
  }

  async delete(id: number) {
    await this.database.delete(hospitals).where(eq(hospitals.id, id));
    return { success: true };
  }
}
