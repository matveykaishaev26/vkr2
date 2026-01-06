import { Module } from '@nestjs/common';
import { AuthGuard, ChiefGuard, OperatorGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { DbModule } from '../db/db.module';

@Module({
  imports: [DbModule],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, ChiefGuard, OperatorGuard],
  exports: [AuthService, AuthGuard, ChiefGuard, OperatorGuard],
})
export class AuthModule {}
