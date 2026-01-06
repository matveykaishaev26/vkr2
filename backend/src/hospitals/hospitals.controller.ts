import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { HospitalsService } from './hospitals.service';
import { OperatorGuard } from '../auth/auth.guard';

@Controller('api/hospitals')
@UseGuards(OperatorGuard)
export class HospitalsController {
  constructor(private readonly hospitalsService: HospitalsService) {}

  @Get()
  async findAll() {
    return await this.hospitalsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.hospitalsService.findOne(id);
  }

  @Post()
  async create(@Body() body: { name: string }) {
    return await this.hospitalsService.create(body);
  }

  @Put(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() body: Partial<{ name: string }>) {
    return await this.hospitalsService.update(id, body);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return await this.hospitalsService.delete(id);
  }
}
