import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MempoolEntity } from '../entities/mempool.entity';

@Injectable()
export class MempoolRepository {
  constructor(
    @InjectRepository(MempoolEntity)
    private readonly repository: Repository<MempoolEntity>,
  ) {}

  /**
   * Add transaction to mempool
   */
  async add(mempoolData: Partial<MempoolEntity>): Promise<MempoolEntity> {
    const entry = this.repository.create(mempoolData);
    return await this.repository.save(entry);
  }

  /**
   * Find transaction in mempool by hash
   */
  async findByTxHash(txHash: string): Promise<MempoolEntity | null> {
    return await this.repository.findOne({ where: { txHash } });
  }

  /**
   * Get all pending transactions (ordered by fee)
   */
  async findAll(): Promise<MempoolEntity[]> {
    return await this.repository.find({
      order: { feePerByte: 'DESC', receivedAt: 'ASC' },
    });
  }

  /**
   * Get top transactions by fee (for mining)
   */
  async findTopByFee(limit: number): Promise<MempoolEntity[]> {
    return await this.repository.find({
      order: { feePerByte: 'DESC', priority: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get transactions by priority
   */
  async findByPriority(minPriority: number = 0): Promise<MempoolEntity[]> {
    return await this.repository
      .createQueryBuilder('mp')
      .where('mp.priority >= :minPriority', { minPriority })
      .orderBy('mp.feePerByte', 'DESC')
      .addOrderBy('mp.priority', 'DESC')
      .getMany();
  }

  /**
   * Remove transaction from mempool
   */
  async remove(txHash: string): Promise<void> {
    await this.repository.delete({ txHash });
  }

  /**
   * Remove multiple transactions
   */
  async removeMany(txHashes: string[]): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .delete()
      .where('txHash IN (:...txHashes)', { txHashes })
      .execute();
  }

  /**
   * Remove expired transactions
   */
  async removeExpired(): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .delete()
      .where('expiresAt < :now', { now: new Date() })
      .execute();

    return result.affected || 0;
  }

  /**
   * Remove old transactions (by receivedAt timestamp)
   */
  async removeOld(olderThanMs: number): Promise<number> {
    const threshold = Date.now() - olderThanMs;

    const result = await this.repository
      .createQueryBuilder()
      .delete()
      .where('receivedAt < :threshold', { threshold })
      .execute();

    return result.affected || 0;
  }

  /**
   * Get mempool size
   */
  async getSize(): Promise<number> {
    return await this.repository.count();
  }

  /**
   * Get total fees in mempool
   */
  async getTotalFees(): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('mp')
      .select('SUM(mp.fee)', 'total')
      .getRawOne();

    return Number(result?.total || 0);
  }

  /**
   * Get mempool statistics
   */
  async getStatistics(): Promise<{
    count: number;
    totalFees: number;
    averageFee: number;
    averageFeePerByte: number;
    totalSize: number;
  }> {
    const count = await this.repository.count();

    const stats = await this.repository
      .createQueryBuilder('mp')
      .select('SUM(mp.fee)', 'totalFees')
      .addSelect('AVG(mp.fee)', 'avgFee')
      .addSelect('AVG(mp.feePerByte)', 'avgFeePerByte')
      .addSelect('SUM(mp.size)', 'totalSize')
      .getRawOne();

    return {
      count,
      totalFees: Number(stats?.totalFees || 0),
      averageFee: Number(stats?.avgFee || 0),
      averageFeePerByte: Number(stats?.avgFeePerByte || 0),
      totalSize: Number(stats?.totalSize || 0),
    };
  }

  /**
   * Check if transaction exists in mempool
   */
  async exists(txHash: string): Promise<boolean> {
    const count = await this.repository.count({ where: { txHash } });
    return count > 0;
  }

  /**
   * Clear entire mempool (use with caution!)
   */
  async clear(): Promise<void> {
    await this.repository.clear();
  }

  /**
   * Get transactions with fee >= minFee
   */
  async findByMinFee(minFee: number): Promise<MempoolEntity[]> {
    return await this.repository
      .createQueryBuilder('mp')
      .where('mp.feePerByte >= :minFee', { minFee })
      .orderBy('mp.feePerByte', 'DESC')
      .getMany();
  }
}
