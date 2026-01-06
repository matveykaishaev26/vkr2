import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { db } from '../db/db.module';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

@Injectable()
export class AuthService {
  constructor(@Inject('DB') private readonly database: typeof db) {}

  async login(login: string, password: string) {
    const userList = await this.database
      .select()
      .from(users)
      .where(eq(users.login, login));

    const user = userList[0];

    if (!user || user.password !== password) {
      throw new UnauthorizedException('Invalid login or password');
    }

    // Возвращаем пользователя без пароля
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async findUserById(id: number) {
    const result = await this.database
      .select()
      .from(users)
      .where(eq(users.id, id));
    
    if (!result[0]) return null;
    
    const { password: _, ...userWithoutPassword } = result[0];
    return userWithoutPassword;
  }
}
