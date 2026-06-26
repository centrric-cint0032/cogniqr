import { Controller, Get, Param, Post, Body, Put, UseGuards, Request } from '@nestjs/common';
import { SessionsService } from './sessions.service';

@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get('active')
  async getActiveSessions(@Request() req) {
    // Assuming auth middleware sets user.restaurantId
    // For now we pass a default or query param if needed. 
    // Wait, the existing orders.controller doesn't use auth heavily yet for restaurantId, let's just fetch all or pass from query.
    // For simplicity:
    const restaurantId = req.query.restaurantId || 'default-restaurant'; // Replace later with actual auth
    return this.sessionsService.getActiveSessions(restaurantId);
  }

  @Post(':id/pay')
  async markAsPaid(
    @Param('id') id: string,
    @Body('paymentMethod') paymentMethod: string
  ) {
    return this.sessionsService.markAsPaid(id, paymentMethod);
  }
}
