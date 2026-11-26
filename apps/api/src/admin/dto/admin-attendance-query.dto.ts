import { Transform } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';
import { emptyToUndefined } from '../../common/utils/empty-to-undefined.js';
import { IsDateOnly } from '../../common/validators/is-date-only.validator.js';

export class AdminAttendanceQueryDto {
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateOnly()
  from?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateOnly()
  to?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsDateOnly()
  date?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  q?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  position?: string;
}
