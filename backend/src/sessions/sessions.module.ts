import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SessionsController } from './sessions.controller';
import { SessionsService } from './sessions.service';
import { TableSession, TableSessionSchema } from '../schemas/tableSession.schema';
import { Table, TableSchema } from '../schemas/table.schema';
import { Order, OrderSchema } from '../schemas/order.schema';
import { Setting, SettingSchema } from '../schemas/setting.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: TableSession.name, schema: TableSessionSchema },
      { name: Table.name, schema: TableSchema },
      { name: Order.name, schema: OrderSchema },
      { name: Setting.name, schema: SettingSchema },
    ]),
  ],
  controllers: [SessionsController],
  providers: [SessionsService],
  exports: [SessionsService],
})
export class SessionsModule {}
