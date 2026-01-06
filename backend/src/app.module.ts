import { Module } from '@nestjs/common';
import { DbModule } from './db/db.module';
import { AuthModule } from './auth/auth.module';
import { PatientsModule } from './patients/patients.module';
import { BedsModule } from './beds/beds.module';
import { RoomsModule } from './rooms/rooms.module';
import { WardsModule } from './wards/wards.module';
import { ZonesModule } from './zones/zones.module';
import { HospitalsModule } from './hospitals/hospitals.module';
import { DistributionModule } from './distribution/distribution.module';
import { ReportsModule } from './reports/reports.module';
import { OperatorsModule } from './operators/operators.module';

@Module({
  imports: [
    DbModule,
    AuthModule,
    PatientsModule,
    BedsModule,
    RoomsModule,
    WardsModule,
    ZonesModule,
    HospitalsModule,
    DistributionModule,
    ReportsModule,
    OperatorsModule,
  ],
})
export class AppModule {}
