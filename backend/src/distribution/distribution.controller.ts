import { Controller, Post, Get, UseGuards } from '@nestjs/common';
import { DistributionService } from './distribution.service';
import { OperatorGuard, ChiefGuard } from '../auth/auth.guard';

@Controller('api/distribution')
export class DistributionController {
  constructor(private readonly distributionService: DistributionService) {}

  @Post('assign')
  @UseGuards(OperatorGuard)
  async assignPatients() {
    return await this.distributionService.assignPatients();
  }

  @Get('statistics')
  @UseGuards(ChiefGuard)
  async getStatistics() {
    return await this.distributionService.getStatistics();
  }
}
