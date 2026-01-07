import { Injectable, Inject } from '@nestjs/common';
import { db } from '../db/db.module';
import { users } from '../db/schema';
import { eq, sql } from 'drizzle-orm';

@Injectable()
export class OperatorsService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  async findAll() {
    const allUsers = await this.database.select().from(users);
    // Возвращаем только операторов и убираем пароли
    return allUsers
      .filter(u => u.role === 'OPERATOR')
      .map(({ password: _, ...user }) => user);
  }

  async findAllPaginated(page = 1, limit = 10) {
    const safePage = page < 1 ? 1 : page;
    const safeLimit = limit < 1 ? 10 : limit;
    const offset = (safePage - 1) * safeLimit;

    const totalResult = await this.database
      .select({ count: sql<number>`count(*)` })
      .from(users)
      .where(eq(users.role, 'OPERATOR'));
    const total = Number(totalResult[0]?.count ?? 0);

    const allUsers = await this.database
      .select()
      .from(users)
      .where(eq(users.role, 'OPERATOR'))
      .limit(safeLimit)
      .offset(offset);

    const data = allUsers.map(({ password: _, ...user }) => user);

    return {
      data,
      page: safePage,
      limit: safeLimit,
      total,
    };
  }

  async findOne(id: number) {
    const result = await this.database
      .select()
      .from(users)
      .where(eq(users.id, id))
      .then(users => users.filter(u => u.role === 'OPERATOR'));

    if (!result[0]) return null;
    
    const { password: _, ...userWithoutPassword } = result[0];
    return userWithoutPassword;
  }

  async create(data: {
    login: string;
    password: string;
    name: string;
    surname: string;
    patronymic?: string;
  }) {
    // Проверяем, что логин уникален
    const existing = await this.database
      .select()
      .from(users)
      .where(eq(users.login, data.login));

    if (existing.length > 0) {
      throw new Error('Login already exists');
    }

    const result = await this.database
      .insert(users)
      .values({
        ...data,
        role: 'OPERATOR',
      })
      .returning();

    const { password: _, ...userWithoutPassword } = result[0];
    return userWithoutPassword;
  }

  async update(id: number, data: Partial<{
    login: string;
    password: string;
    name: string;
    surname: string;
    patronymic: string | null;
  }>) {
    // Проверяем, что это оператор
    const existing = await this.database
      .select()
      .from(users)
      .where(eq(users.id, id))
      .then(users => users[0]);

    if (!existing || existing.role !== 'OPERATOR') {
      throw new Error('User not found or is not an operator');
    }

    // Если меняется логин, проверяем уникальность
    if (data.login && data.login !== existing.login) {
      const loginExists = await this.database
        .select()
        .from(users)
        .where(eq(users.login, data.login));

      if (loginExists.length > 0) {
        throw new Error('Login already exists');
      }
    }

    const result = await this.database
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();

    const { password: _, ...userWithoutPassword } = result[0];
    return userWithoutPassword;
  }

  async delete(id: number) {
    // Проверяем, что это оператор
    const existing = await this.database
      .select()
      .from(users)
      .where(eq(users.id, id))
      .then(users => users[0]);

    if (!existing || existing.role !== 'OPERATOR') {
      throw new Error('User not found or is not an operator');
    }

    await this.database.delete(users).where(eq(users.id, id));
    return { success: true };
  }
}
