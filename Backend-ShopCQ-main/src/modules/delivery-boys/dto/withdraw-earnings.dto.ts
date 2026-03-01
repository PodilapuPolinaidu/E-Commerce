import { IsNumber, IsString, IsOptional, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class WithdrawEarningsDto {
  @ApiProperty({ description: 'Amount to withdraw', minimum: 1 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ description: 'Payment method (bank transfer, UPI, etc.)' })
  @IsString()
  paymentMethod: string;

  @ApiProperty({ description: 'Payment details (account number, UPI ID, etc.)' })
  @IsString()
  paymentDetails: string;

  @ApiProperty({ description: 'Additional notes', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
} 