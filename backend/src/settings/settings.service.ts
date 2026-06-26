import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Setting, SettingDocument } from '../schemas/setting.schema';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(Setting.name) private settingModel: Model<SettingDocument>,
  ) {}

  async getSettings(restaurantId: string): Promise<SettingDocument> {
    let setting = await this.settingModel.findOne({ restaurantId });
    if (!setting) {
      setting = new this.settingModel({
        restaurantId,
        taxRate: 0,
        taxType: 'exclusive',
      });
      await setting.save();
    }
    return setting;
  }

  async updateSettings(restaurantId: string, data: Partial<Setting>): Promise<SettingDocument> {
    const setting = await this.settingModel.findOneAndUpdate(
      { restaurantId },
      { $set: data },
      { new: true, upsert: true }
    );
    return setting;
  }
}
