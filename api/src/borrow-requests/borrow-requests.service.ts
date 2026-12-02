import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestStatusDto } from './dto/update-borrow-request-status.dto';
import { calculateFine } from './fine-calculator';

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 1;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const ACTIVE_BORROW_STATUSES = [BorrowStatus.PENDING, BorrowStatus.APPROVED];

const ALLOWED_STATUS_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  [BorrowStatus.PENDING]: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
  [BorrowStatus.APPROVED]: [BorrowStatus.RETURNED],
  [BorrowStatus.REJECTED]: [],
  [BorrowStatus.RETURNED]: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    const requestedAt = new Date();
    const dueDate = new Date(
      requestedAt.getTime() + LOAN_PERIOD_DAYS * MILLISECONDS_PER_DAY,
    );

    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const books = await transaction.book.findMany({
            where: { id: { in: dto.bookIds } },
            select: { id: true },
          });
          if (books.length !== dto.bookIds.length) {
            throw new NotFoundException(
              'One or more requested books could not be found.',
            );
          }

          const existingRequests = await transaction.borrowRequest.findMany({
            where: {
              userId,
              bookId: { in: dto.bookIds },
              status: { in: ACTIVE_BORROW_STATUSES },
            },
            select: { bookId: true },
          });
          if (existingRequests.length > 0) {
            throw new ConflictException(
              'An active borrow request already exists for one or more books.',
            );
          }

          return Promise.all(
            dto.bookIds.map((bookId) =>
              transaction.borrowRequest.create({
                data: { userId, bookId, requestedAt, dueDate },
                include: {
                  book: { select: { id: true, title: true, author: true } },
                },
              }),
            ),
          );
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002' || error.code === 'P2034') {
          throw new ConflictException(
            'An active borrow request already exists for one or more books. Please refresh and try again.',
          );
        }
        if (error.code === 'P2003') {
          throw new NotFoundException(
            'One or more requested books could not be found.',
          );
        }
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: { select: { id: true, title: true, author: true } },
      },
      orderBy: { requestedAt: 'desc' },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestStatusDto) {
    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const request = await transaction.borrowRequest.findUnique({
            where: { id },
          });
          if (!request) {
            throw new NotFoundException(`Borrow request ${id} not found.`);
          }

          if (
            !ALLOWED_STATUS_TRANSITIONS[request.status].includes(dto.status)
          ) {
            throw new BadRequestException(
              `Cannot change a borrow request from ${request.status} to ${dto.status}.`,
            );
          }

          if (dto.status === BorrowStatus.RETURNED) {
            const returnDate = new Date();
            const fineAmount = calculateFine(
              request.dueDate,
              returnDate,
              FINE_RATE_PER_DAY,
            );

            return transaction.borrowRequest.update({
              where: { id },
              data: {
                status: BorrowStatus.RETURNED,
                returnDate,
                fineAmount: new Prisma.Decimal(fineAmount.toFixed(2)),
              },
              include: {
                user: { select: { id: true, name: true, email: true } },
                book: { select: { id: true, title: true, author: true } },
              },
            });
          }

          return transaction.borrowRequest.update({
            where: { id },
            data: { status: dto.status },
            include: {
              user: { select: { id: true, name: true, email: true } },
              book: { select: { id: true, title: true, author: true } },
            },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new NotFoundException(`Borrow request ${id} not found.`);
        }
        if (error.code === 'P2034') {
          throw new ConflictException(
            'The borrow request changed during this update. Please refresh and try again.',
          );
        }
      }
      throw error;
    }
  }
}
