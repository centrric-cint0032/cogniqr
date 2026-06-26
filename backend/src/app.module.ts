import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { TablesModule } from './tables/tables.module';
import { OrdersModule } from './orders/orders.module';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { UploadModule } from './upload/upload.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { SeedModule } from './seed/seed.module';
import { SessionsModule } from './sessions/sessions.module';
import { SettingsModule } from './settings/settings.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb+srv://aisha:Cognifyr%40Aisha@cluster1.inin5k7.mongodb.net/cogniqr?retryWrites=true&w=majority&appName=Cluster1'),
    AuthModule,
    UsersModule,
    ProductsModule,
    TablesModule,
    OrdersModule,
        RestaurantsModule,
        UploadModule,
    DashboardModule,
    SeedModule,
    SessionsModule,
    SettingsModule,
  ],
})
export class AppModule {}
