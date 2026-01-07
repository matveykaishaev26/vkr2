import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { patients } from '../db/schema';
import { DistributionService } from '../distribution/distribution.service';
import { eq, sql } from 'drizzle-orm';

@Injectable()
export class PatientsService {
  constructor(
    @Inject('DB') private readonly database: typeof db,
    private readonly distributionService: DistributionService,
  ) {}

  async findAll() {
    return await this.database.select().from(patients);
  }

  async findAllPaginated(page = 1, limit = 10) {
    const safePage = page < 1 ? 1 : page;
    const safeLimit = limit < 1 ? 10 : limit;
    const offset = (safePage - 1) * safeLimit;

    const totalResult = await this.database
      .select({ count: sql<number>`count(*)` })
      .from(patients);
    const total = Number(totalResult[0]?.count ?? 0);

    const data = await this.database
      .select()
      .from(patients)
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

    // Автоматическое распределение пациентов после добавления
    await this.distributionService.assignPatients();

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

    // Автоматическое перераспределение пациентов после изменения данных
    await this.distributionService.assignPatients();

    return result[0] || null;
  }

  async delete(id: number) {
    await this.database.delete(patients).where(eq(patients.id, id));

    // Автоматическое перераспределение пациентов после выписки/удаления
    await this.distributionService.assignPatients();

    return { success: true };
  }
}
