import { Controller, Get, Post, Body, Patch, Put, Param, Delete, UseGuards, Request, Query } from '@nestjs/common';
import { TablesService } from './tables.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateTableRequest } from '../types/local';

@Controller('tables')
export class TablesController {
  constructor(private readonly tablesService: TablesService) {}

  @Post()
  create(@Body() createTableDto: CreateTableRequest) {
    const restaurantId = createTableDto.restaurantId || 'default-restaurant-id';
    return this.tablesService.create(createTableDto, restaurantId);
  }

  @Get()
  findAll(@Query('restaurantId') restaurantId?: string) {
    return this.tablesService.findAll(restaurantId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.tablesService.findOne(id);
  }

  @Get(':id/qr')
  generateQRCode(@Param('id') id: string) {
    return this.tablesService.generateQRCode(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateTableDto: any) {
    return this.tablesService.update(id, updateTableDto);
  }

  @Put(':id')
  updatePut(@Param('id') id: string, @Body() updateTableDto: any) {
    return this.tablesService.update(id, updateTableDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.tablesService.remove(id);
  }
}
