import { Controller, Get, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BlockchainService } from './blockchain.service';
import { AddNodesDto } from './dto/node.dto';
import { CreateTransactionDto } from './dto/transaction.dto';

@ApiTags('blockchain')
@Controller('chain')
export class BlockchainController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Get()
  @ApiOperation({ summary: 'Get the entire blockchain' })
  @ApiResponse({
    status: 200,
    description: 'Returns the blockchain and its length',
  })
  getBlockchain() {
    return this.blockchainService.getChain();
  }

  @Post('mine')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mine a new block' })
  @ApiResponse({
    status: 200,
    description: 'A new block has been mined and added to the chain',
  })
  mineNewBlock() {
    return this.blockchainService.mineBlock();
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get all pending transactions' })
  @ApiResponse({
    status: 200,
    description: 'Returns all pending transactions that will be added to the next block',
  })
  getPendingTransactions() {
    return this.blockchainService.getPendingTransactions();
  }

  @Post('transactions/new')
  @ApiOperation({ summary: 'Create a new transaction' })
  @ApiResponse({
    status: 201,
    description: 'Transaction has been created and added to pending transactions',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid transaction data',
  })
  addNewTransaction(@Body() createTransactionDto: CreateTransactionDto) {
    return this.blockchainService.addTransaction(createTransactionDto);
  }

  @Post('nodes/add')
  @ApiOperation({ summary: 'Add new nodes to the blockchain network' })
  @ApiResponse({
    status: 201,
    description: 'Nodes have been added to the network',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid nodes data',
  })
  addNewNode(@Body() addNodesDto: AddNodesDto) {
    return this.blockchainService.addNodes(addNodesDto);
  }

  @Get('nodes/conflicts/resolve')
  @ApiOperation({ summary: 'Resolve conflicts using the Longest Chain rule' })
  @ApiResponse({
    status: 200,
    description: 'Conflicts resolved - chain may or may not be replaced',
  })
  async resolveNodeConflicts() {
    return await this.blockchainService.resolveConflicts();
  }
}
