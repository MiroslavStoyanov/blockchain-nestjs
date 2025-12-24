import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { BlockEntity } from '../entities/block.entity';

@Injectable()
export class BlockRepository {
  constructor(
    @InjectRepository(BlockEntity)
    private readonly repository: Repository<BlockEntity>,
  ) {}

  /**
   * Create a new block
   */
  async create(blockData: Partial<BlockEntity>): Promise<BlockEntity> {
    const block = this.repository.create(blockData);
    return await this.repository.save(block);
  }

  /**
   * Find block by hash
   */
  async findByHash(hash: string): Promise<BlockEntity | null> {
    return await this.repository.findOne({
      where: { hash },
      relations: ['transactions'],
    });
  }

  /**
   * Find block by index
   */
  async findByIndex(index: number): Promise<BlockEntity | null> {
    return await this.repository.findOne({
      where: { index, isMainChain: true },
      relations: ['transactions'],
    });
  }

  /**
   * Get the latest block
   */
  async findLatest(): Promise<BlockEntity | null> {
    return await this.repository.findOne({
      where: { isMainChain: true },
      order: { index: 'DESC' },
      relations: ['transactions'],
    });
  }

  /**
   * Get blockchain height (latest block index)
   */
  async getChainHeight(): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('block')
      .select('MAX(block.index)', 'height')
      .where('block.isMainChain = :isMainChain', { isMainChain: true })
      .getRawOne();

    return Number(result?.height || 0);
  }

  /**
   * Get blocks in range
   */
  async findInRange(startIndex: number, endIndex: number): Promise<BlockEntity[]> {
    return await this.repository.find({
      where: {
        index: Between(startIndex, endIndex),
        isMainChain: true,
      },
      order: { index: 'ASC' },
    });
  }

  /**
   * Get recent blocks
   */
  async findRecent(limit: number = 10): Promise<BlockEntity[]> {
    return await this.repository.find({
      where: { isMainChain: true },
      order: { index: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get blocks by miner address
   */
  async findByMiner(minerAddress: string): Promise<BlockEntity[]> {
    return await this.repository.find({
      where: { minerAddress, isMainChain: true },
      order: { index: 'DESC' },
    });
  }

  /**
   * Get all blocks (with pagination)
   */
  async findAll(
    page: number = 1,
    limit: number = 50,
  ): Promise<{ blocks: BlockEntity[]; total: number }> {
    const [blocks, total] = await this.repository.findAndCount({
      where: { isMainChain: true },
      order: { index: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { blocks, total };
  }

  /**
   * Get genesis block
   */
  async findGenesis(): Promise<BlockEntity | null> {
    return await this.repository.findOne({
      where: { index: 1 },
    });
  }

  /**
   * Update block confirmations
   */
  async updateConfirmations(blockId: string, confirmations: number): Promise<void> {
    await this.repository.update(blockId, { confirmations });
  }

  /**
   * Check if block exists by hash
   */
  async existsByHash(hash: string): Promise<boolean> {
    const count = await this.repository.count({ where: { hash } });
    return count > 0;
  }

  /**
   * Get total blocks count
   */
  async count(): Promise<number> {
    return await this.repository.count({
      where: { isMainChain: true },
    });
  }

  /**
   * Get average block time (in seconds)
   */
  async getAverageBlockTime(limit: number = 100): Promise<number> {
    const blocks = await this.repository.find({
      where: { isMainChain: true },
      order: { index: 'DESC' },
      take: limit,
      select: ['timestamp'],
    });

    if (blocks.length < 2) return 0;

    const times = blocks.map((b) => Number(b.timestamp));
    const differences = [];

    for (let i = 0; i < times.length - 1; i++) {
      differences.push(times[i] - times[i + 1]);
    }

    const average = differences.reduce((a, b) => a + b, 0) / differences.length;
    return Math.round(average / 1000); // Convert to seconds
  }

  /**
   * Mark block as orphaned (for fork handling)
   */
  async markAsOrphaned(blockId: string): Promise<void> {
    await this.repository.update(blockId, { isMainChain: false });
  }
}
