import { IsEnum } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestStatusDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;
}
