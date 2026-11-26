import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { emptyToUndefined } from '../../common/utils/empty-to-undefined.js';

export class ListEmployeesQueryDto {
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  q?: string;

  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  position?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return emptyToUndefined({ value });
  })
  @IsBoolean()
  isActive?: boolean;
}
