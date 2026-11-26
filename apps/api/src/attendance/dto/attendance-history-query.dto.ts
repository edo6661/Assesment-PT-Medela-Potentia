import { IsOptional } from 'class-validator';
import { IsDateOnly } from '../../common/validators/is-date-only.validator.js';

export class AttendanceHistoryQueryDto {
  @IsOptional()
  @IsDateOnly()
  from?: string;

  @IsOptional()
  @IsDateOnly()
  to?: string;
}
