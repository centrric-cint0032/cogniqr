import { Controller, Get, Put, Body, Request } from '@nestjs/common';
import { SettingsService } from './settings.service';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  async getSettings(@Request() req) {
    const restaurantId = req.query.restaurantId || 'default-restaurant'; // Replace later with actual auth
    return this.settingsService.getSettings(restaurantId);
  }

  @Put()
  async updateSettings(@Request() req, @Body() data: any) {
    const restaurantId = req.query.restaurantId || 'default-restaurant'; // Replace later with actual auth
    return this.settingsService.updateSettings(restaurantId, data);
  }
}
