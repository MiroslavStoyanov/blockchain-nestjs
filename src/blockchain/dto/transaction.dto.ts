import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';

export class CreateTransactionDto {
  @ApiProperty({
    description: 'The address of the sender',
    example: 'Alice',
  })
  @IsString()
  @IsNotEmpty()
  sender: string;

  @ApiProperty({
    description: 'The address of the recipient',
    example: 'Bob',
  })
  @IsString()
  @IsNotEmpty()
  recipient: string;

  @ApiProperty({
    description: 'The amount to transfer',
    example: 100,
  })
  @IsNumber()
  @IsPositive()
  amount: number;
}
