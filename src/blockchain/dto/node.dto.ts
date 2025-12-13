import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize } from 'class-validator';
import { IsUrl, IsArray } from 'class-validator';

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
