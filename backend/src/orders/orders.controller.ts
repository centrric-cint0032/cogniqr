import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateOrderRequest } from '../types/local';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() createOrderDto: CreateOrderRequest) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  findAll(@Query('restaurantId') restaurantId?: string) {
    return this.ordersService.findAll(restaurantId);
  }

  @Get('table/:tableId')
  findByTable(@Param('tableId') tableId: string) {
    return this.ordersService.findByTable(tableId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Patch(':id/status')
  // @UseGuards(JwtAuthGuard)
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.ordersService.updateStatus(id, status);
  }

  @Patch(':id/confirm')
  // @UseGuards(JwtAuthGuard)
  confirmOrder(@Param('id') id: string) {
    return this.ordersService.updateStatus(id, 'confirmed');
  }

  @Patch(':id/start-preparing')
  // @UseGuards(JwtAuthGuard)
  startPreparing(@Param('id') id: string) {
    return this.ordersService.updateStatus(id, 'preparing');
  }

  @Patch(':id/mark-ready')
  // @UseGuards(JwtAuthGuard)
  markReady(@Param('id') id: string) {
    return this.ordersService.updateStatus(id, 'ready');
  }

  @Patch(':id/complete')
  // @UseGuards(JwtAuthGuard)
  completeOrder(@Param('id') id: string) {
    return this.ordersService.updateStatus(id, 'completed');
  }

  @Patch(':id/cancel')
  // @UseGuards(JwtAuthGuard)
  cancelOrder(@Param('id') id: string) {
    return this.ordersService.updateStatus(id, 'cancelled');
  }

  @Delete(':id')
  // @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.ordersService.remove(id);
  }
}
