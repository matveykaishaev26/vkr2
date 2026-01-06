import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { patients } from '../db/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class PatientsService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  async findAll() {
    return await this.database.select().from(patients);
  }

  async findOne(id: number) {
    const result = await this.database.select().from(patients).where(eq(patients.id, id));
    return result[0] || null;
  }

  async create(data: {
    snils: string;
    name: string;
    surname: string;
    patronymic?: string;
    severity: 'T1' | 'T2' | 'T3';
    admissionDate: Date;
    dischargeDate?: Date;
  }) {
    const result = await this.database.insert(patients).values(data).returning();
    return result[0];
  }

  async update(id: number, data: Partial<{
    snils: string;
    name: string;
    surname: string;
    patronymic: string | null;
    severity: 'T1' | 'T2' | 'T3';
    admissionDate: Date;
    dischargeDate: Date | null;
  }>) {
    const result = await this.database
      .update(patients)
      .set(data)
      .where(eq(patients.id, id))
      .returning();
    return result[0] || null;
  }

  async delete(id: number) {
    await this.database.delete(patients).where(eq(patients.id, id));
    return { success: true };
  }
}
