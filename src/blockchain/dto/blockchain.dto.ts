import {
  IsString,
  IsNumber,
  IsNotEmpty,
  IsPositive,
  IsArray,
  ArrayMinSize,
  IsUrl,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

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

export class AddNodesDto {
  @ApiProperty({
    description: 'Array of node URLs to add to the network',
    example: ['http://127.0.0.1:3001', 'http://127.0.0.1:3002'],
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsUrl({}, { each: true })
  nodes: string[];
}
