import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionEntity, TransactionStatus } from '../entities/transaction.entity';

@Injectable()
export class TransactionRepository {
  constructor(
    @InjectRepository(TransactionEntity)
    private readonly repository: Repository<TransactionEntity>,
  ) {}

  /**
   * Create a new transaction
   */
  async create(transactionData: Partial<TransactionEntity>): Promise<TransactionEntity> {
    const transaction = this.repository.create(transactionData);
    return await this.repository.save(transaction);
  }

  /**
   * Find transaction by hash
   */
  async findByHash(txHash: string): Promise<TransactionEntity | null> {
    return await this.repository.findOne({
      where: { txHash },
      relations: ['block', 'outputs'],
    });
  }

  /**
   * Find transactions by block ID
   */
  async findByBlockId(blockId: string): Promise<TransactionEntity[]> {
    return await this.repository.find({
      where: { blockId },
      order: { timestamp: 'ASC' },
    });
  }

  /**
   * Find transactions by sender
   */
  async findBySender(sender: string, limit: number = 50): Promise<TransactionEntity[]> {
    return await this.repository.find({
      where: { sender },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  /**
   * Find transactions by recipient
   */
  async findByRecipient(recipient: string, limit: number = 50): Promise<TransactionEntity[]> {
    return await this.repository.find({
      where: { recipient },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  /**
   * Find transactions by address (sender OR recipient)
   */
  async findByAddress(address: string, limit: number = 50): Promise<TransactionEntity[]> {
    return await this.repository
      .createQueryBuilder('tx')
      .where('tx.sender = :address OR tx.recipient = :address', { address })
      .orderBy('tx.timestamp', 'DESC')
      .take(limit)
      .getMany();
  }

  /**
   * Find pending transactions
   */
  async findPending(): Promise<TransactionEntity[]> {
    return await this.repository.find({
      where: { status: TransactionStatus.PENDING },
      order: { timestamp: 'ASC' },
    });
  }

  /**
   * Find confirmed transactions
   */
  async findConfirmed(limit: number = 100): Promise<TransactionEntity[]> {
    return await this.repository.find({
      where: { status: TransactionStatus.CONFIRMED },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  /**
   * Update transaction status
   */
  async updateStatus(
    txHash: string,
    status: TransactionStatus,
    blockId?: string,
    blockIndex?: number,
  ): Promise<void> {
    const updateData: Partial<TransactionEntity> = { status };
    if (blockId) updateData.blockId = blockId;
    if (blockIndex !== undefined) updateData.blockIndex = blockIndex;

    await this.repository.update({ txHash }, updateData);
  }

  /**
   * Update confirmations
   */
  async updateConfirmations(txHash: string, confirmations: number): Promise<void> {
    await this.repository.update({ txHash }, { confirmations });
  }

  /**
   * Check if transaction exists
   */
  async existsByHash(txHash: string): Promise<boolean> {
    const count = await this.repository.count({ where: { txHash } });
    return count > 0;
  }

  /**
   * Get transaction count by address
   */
  async countByAddress(address: string): Promise<number> {
    return await this.repository
      .createQueryBuilder('tx')
      .where('tx.sender = :address OR tx.recipient = :address', { address })
      .getCount();
  }

  /**
   * Get total transaction volume by address
   */
  async getTotalVolumeByAddress(address: string): Promise<{
    sent: number;
    received: number;
  }> {
    const sentResult = await this.repository
      .createQueryBuilder('tx')
      .select('SUM(tx.amount)', 'total')
      .where('tx.sender = :address', { address })
      .andWhere('tx.status = :status', { status: TransactionStatus.CONFIRMED })
      .getRawOne();

    const receivedResult = await this.repository
      .createQueryBuilder('tx')
      .select('SUM(tx.amount)', 'total')
      .where('tx.recipient = :address', { address })
      .andWhere('tx.status = :status', { status: TransactionStatus.CONFIRMED })
      .getRawOne();

    return {
      sent: Number(sentResult?.total || 0),
      received: Number(receivedResult?.total || 0),
    };
  }

  /**
   * Get recent transactions with pagination
   */
  async findRecent(
    page: number = 1,
    limit: number = 50,
  ): Promise<{ transactions: TransactionEntity[]; total: number }> {
    const [transactions, total] = await this.repository.findAndCount({
      where: { status: TransactionStatus.CONFIRMED },
      order: { timestamp: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { transactions, total };
  }

  /**
   * Get total transaction count
   */
  async count(): Promise<number> {
    return await this.repository.count();
  }

  /**
   * Get transaction count by status
   */
  async countByStatus(status: TransactionStatus): Promise<number> {
    return await this.repository.count({ where: { status } });
  }
}
