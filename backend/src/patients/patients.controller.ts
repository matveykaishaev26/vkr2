import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { OperatorGuard } from '../auth/auth.guard';

@Controller('api/patients')
@UseGuards(OperatorGuard)
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Get()
  async findAll() {
    return await this.patientsService.findAll();
  }

  @Get('paginated')
  async findAllPaginated(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    return await this.patientsService.findAllPaginated(pageNum, limitNum);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.patientsService.findOne(id);
  }

  @Post()
  async create(@Body() body: {
    snils: string;
    name: string;
    surname: string;
    patronymic?: string;
    severity: 'T1' | 'T2' | 'T3';
    admissionDate: string;
    dischargeDate?: string;
  }) {
    return await this.patientsService.create({
      ...body,
      admissionDate: new Date(body.admissionDate),
      dischargeDate: body.dischargeDate ? new Date(body.dischargeDate) : undefined,
    });
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<{
      snils: string;
      name: string;
      surname: string;
      patronymic: string | null;
      severity: 'T1' | 'T2' | 'T3';
      admissionDate: string;
      dischargeDate: string | null;
    }>,
  ) {
    const updateData: any = { ...body };
    if (body.admissionDate) updateData.admissionDate = new Date(body.admissionDate);
    if (body.dischargeDate !== undefined) {
      updateData.dischargeDate = body.dischargeDate ? new Date(body.dischargeDate) : null;
    }
    return await this.patientsService.update(id, updateData);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return await this.patientsService.delete(id);
  }
}
