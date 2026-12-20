import { LeadSource } from '@prisma/client';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateLeadDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  customerName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  phone: string;

  @IsEnum(LeadSource)
  source: LeadSource;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;

  /** Taka as a decimal string with at most two decimals, for example "50000" or "50000.50". */
  @Matches(/^\d{1,10}(\.\d{1,2})?$/, {
    message: 'expectedAmount must be a decimal number with at most 2 decimals',
  })
  expectedAmount: string;

  @IsOptional()
  @IsUUID()
  assignedToId?: string;
}
