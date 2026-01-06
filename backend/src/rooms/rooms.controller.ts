import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { OperatorGuard } from '../auth/auth.guard';

@Controller('api/rooms')
@UseGuards(OperatorGuard)
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @Get()
  async findAll() {
    return await this.roomsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.roomsService.findOne(id);
  }

  @Post()
  async create(@Body() body: {
    wardId: number;
    roomNumber: string;
    bedsCount: number;
    currentType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
    zoneId?: number;
  }) {
    return await this.roomsService.create(body);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<{
      wardId: number;
      roomNumber: string;
      bedsCount: number;
      currentType: 'standard' | 'ICU' | 'oxygen' | 'monitoring';
      zoneId: number | null;
    }>,
  ) {
    return await this.roomsService.update(id, body);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return await this.roomsService.delete(id);
  }
}
