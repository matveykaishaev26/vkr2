import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { BedsService } from './beds.service';
import { OperatorGuard } from '../auth/auth.guard';

@Controller('api/beds')
@UseGuards(OperatorGuard)
export class BedsController {
  constructor(private readonly bedsService: BedsService) {}

  @Get()
  async findAll() {
    return await this.bedsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.bedsService.findOne(id);
  }

  @Post()
  async create(@Body() body: {
    roomId: number;
    bedNumber: string;
    bedType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    status?: 'free' | 'occupied' | 'maintenance';
  }) {
    return await this.bedsService.create(body);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<{
      roomId: number;
      bedNumber: string;
      bedType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
      status: 'free' | 'occupied' | 'maintenance';
    }>,
  ) {
    return await this.bedsService.update(id, body);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return await this.bedsService.delete(id);
  }
}
