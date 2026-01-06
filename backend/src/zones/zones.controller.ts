import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ZonesService } from './zones.service';
import { OperatorGuard } from '../auth/auth.guard';

@Controller('api/zones')
@UseGuards(OperatorGuard)
export class ZonesController {
  constructor(private readonly zonesService: ZonesService) {}

  @Get()
  async findAll() {
    return await this.zonesService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.zonesService.findOne(id);
  }

  @Post()
  async create(@Body() body: { name: string; description?: string }) {
    return await this.zonesService.create(body);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<{ name: string; description: string | null }>,
  ) {
    return await this.zonesService.update(id, body);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return await this.zonesService.delete(id);
  }
}
