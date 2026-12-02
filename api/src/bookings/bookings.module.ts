import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { AdminBookingsController } from './admin-bookings.controller';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';

@Module({
  imports: [PassportModule],
  controllers: [BookingsController, AdminBookingsController],
  providers: [BookingsService, JwtAuthGuard, RolesGuard],
  exports: [BookingsService],
})
export class BookingsModule {}
