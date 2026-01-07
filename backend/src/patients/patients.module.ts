import { Module } from '@nestjs/common';
import { PatientsController } from './patients.controller';
import { PatientsService } from './patients.service';
import { DbModule } from '../db/db.module';
import { DistributionModule } from '../distribution/distribution.module';

@Module({
  imports: [DbModule, DistributionModule],
  controllers: [PatientsController],
  providers: [PatientsService],
  exports: [PatientsService],
})
export class PatientsModule {}
