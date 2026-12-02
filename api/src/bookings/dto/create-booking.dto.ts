import { IsDateString, IsNotEmpty, IsString, Matches } from 'class-validator';

const ISO_DATE_TIME_WITH_TIME_ZONE =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export class CreateBookingDto {
  @IsString()
  @IsNotEmpty()
  spaceId!: string;

  @IsDateString()
  @Matches(ISO_DATE_TIME_WITH_TIME_ZONE)
  startAt!: string;

  @IsDateString()
  @Matches(ISO_DATE_TIME_WITH_TIME_ZONE)
  endAt!: string;
}
