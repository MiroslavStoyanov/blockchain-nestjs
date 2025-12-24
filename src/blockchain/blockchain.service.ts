import { Injectable } from '@nestjs/common';
import { BlockchainMetadataRepository, BlockRepository } from 'src/database/repositories';

@Injectable()
export class BlockchainService {
  constructor(
    private readonly blockRepository: BlockRepository,
    private readonly metadataRepository: BlockchainMetadataRepository,
  ) {}

  async getLatestBlock() {
    return await this.blockRepository.findLatest();
  }

  async getBlockchainHeight() {
    return await this.blockRepository.getChainHeight();
  }

  async getBlockRange(start: number, end: number) {
    return await this.blockRepository.findInRange(start, end);
  }

  async mineBlock(blockData) {
    const block = await this.blockRepository.create({
      index: blockData.index,
      hash: blockData.hash,
      previousHash: blockData.previousHash,
      timestamp: blockData.timestamp,
      proof: blockData.proof,
      blockTime: new Date(blockData.timestamp),
      transactionCount: blockData.transactions.length,
    });

    await this.metadataRepository.increment('currentBlockHeight');

    return block;
  }

  async blockExists(hash: string) {
    return await this.blockRepository.existsByHash(hash);
  }

  async getAverageBlockTime() {
    return await this.blockRepository.getAverageBlockTime(100);
  }
}
