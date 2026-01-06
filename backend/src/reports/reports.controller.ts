import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ChiefGuard } from '../auth/auth.guard';
import type { Response } from 'express';

@Controller('api/reports')
@UseGuards(ChiefGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('excel')
  async downloadExcel(@Res() res: Response) {
    const buffer = await this.reportsService.generateExcelReport();
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=hospital_report.xlsx');
    res.send(buffer);
  }
}
