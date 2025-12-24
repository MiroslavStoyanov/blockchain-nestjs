import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BlockchainService } from './blockchain.service';

@ApiTags('blockchain')
@Controller('chain')
export class BlockchainController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Get()
  @ApiOperation({ summary: 'Gets the latest block of the blockchain' })
  @ApiResponse({
    status: 200,
    description: 'Gets the latest block of the blockchain',
  })
  public async getLatestBlock() {
    return this.blockchainService.getLatestBlock();
  }

  @Get('height')
  @ApiOperation({ summary: 'Gets the current height of the blockchain' })
  @ApiResponse({
    status: 200,
    description: 'Gets the current height of the blockchain',
  })
  public async getChainHeight() {
    return this.blockchainService.getBlockchainHeight();
  }

  @Get('height')
  @ApiOperation({ summary: 'Gets the current block range' })
  @ApiResponse({
    status: 200,
    description: 'Gets the current block range',
  })
  public async getBlockRange(@Query() start: number, @Query() end: number) {
    return this.blockchainService.getBlockRange(start, end);
  }
}
