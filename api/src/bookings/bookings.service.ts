import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      select: { id: true, name: true, description: true },
      orderBy: { name: 'asc' },
    });
  }

  async create(userId: string, dto: CreateBookingDto) {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);
    const now = new Date();

    if (
      !Number.isFinite(startAt.getTime()) ||
      !Number.isFinite(endAt.getTime())
    ) {
      throw new BadRequestException('Booking dates must be valid date-times.');
    }
    if (startAt <= now) {
      throw new BadRequestException(
        'Booking start time must be in the future.',
      );
    }
    if (endAt <= startAt) {
      throw new BadRequestException(
        'Booking end time must be after its start time.',
      );
    }

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const space = await transaction.space.findUnique({
            where: { id: dto.spaceId },
            select: { id: true, isActive: true },
          });
          if (!space || !space.isActive) {
            throw new NotFoundException('The selected space is not available.');
          }

          const overlappingBooking = await transaction.booking.findFirst({
            where: {
              spaceId: dto.spaceId,
              status: { not: BookingStatus.CANCELLED },
              startAt: { lt: endAt },
              endAt: { gt: startAt },
            },
            select: { id: true },
          });
          if (overlappingBooking) {
            throw new ConflictException(
              'The selected space already has a booking during that time.',
            );
          }

          return transaction.booking.create({
            data: { userId, spaceId: dto.spaceId, startAt, endAt },
            include: {
              space: { select: { id: true, name: true } },
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2034') {
          throw new ConflictException(
            'The space availability changed. Please select another time.',
          );
        }
        if (error.code === 'P2003') {
          throw new NotFoundException('The selected space is not available.');
        }
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        space: { select: { id: true, name: true } },
      },
      orderBy: { startAt: 'asc' },
    });
  }
}
