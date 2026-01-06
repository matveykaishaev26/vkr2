import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { zones } from '../db/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class ZonesService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  async findAll() {
    return await this.database.select().from(zones);
  }

  async findOne(id: number) {
    const result = await this.database.select().from(zones).where(eq(zones.id, id));
    return result[0] || null;
  }

  async create(data: { name: string; description?: string }) {
    const result = await this.database.insert(zones).values(data).returning();
    return result[0];
  }

  async update(id: number, data: Partial<{ name: string; description: string | null }>) {
    const result = await this.database
      .update(zones)
      .set(data)
      .where(eq(zones.id, id))
      .returning();
    return result[0] || null;
  }

  async delete(id: number) {
    await this.database.delete(zones).where(eq(zones.id, id));
    return { success: true };
  }
}
