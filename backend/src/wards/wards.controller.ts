import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { WardsService } from './wards.service';
import { OperatorGuard } from '../auth/auth.guard';

@Controller('api/wards')
@UseGuards(OperatorGuard)
export class WardsController {
  constructor(private readonly wardsService: WardsService) {}

  @Get()
  async findAll() {
    return await this.wardsService.findAll();
  }

  @Get('paginated')
  async findAllPaginated(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    return await this.wardsService.findAllPaginated(pageNum, limitNum);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.wardsService.findOne(id);
  }

  @Post()
  async create(@Body() body: {
    hospitalId: number;
    name: string;
    typeDefault: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    currentType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    zoneId?: number;
  }) {
    return await this.wardsService.create(body);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<{
      hospitalId: number;
      name: string;
      typeDefault: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
      currentType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
      zoneId: number | null;
    }>,
  ) {
    return await this.wardsService.update(id, body);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return await this.wardsService.delete(id);
  }
}
