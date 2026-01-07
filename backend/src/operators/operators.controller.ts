import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { OperatorsService } from './operators.service';
import { ChiefGuard } from '../auth/auth.guard';

@Controller('api/operators')
@UseGuards(ChiefGuard)
export class OperatorsController {
  constructor(private readonly operatorsService: OperatorsService) {}

  @Get()
  async findAll() {
    return await this.operatorsService.findAll();
  }

  @Get('paginated')
  async findAllPaginated(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    return await this.operatorsService.findAllPaginated(pageNum, limitNum);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.operatorsService.findOne(id);
  }

  @Post()
  async create(@Body() body: {
    login: string;
    password: string;
    name: string;
    surname: string;
    patronymic?: string;
  }) {
    return await this.operatorsService.create(body);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Partial<{
      login: string;
      password: string;
      name: string;
      surname: string;
      patronymic: string | null;
    }>,
  ) {
    return await this.operatorsService.update(id, body);
  }

  @Delete(':id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return await this.operatorsService.delete(id);
  }
}
