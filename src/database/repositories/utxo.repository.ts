import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UTXOEntity } from '../entities/utxo.entity';

@Injectable()
export class UTXORepository {
  constructor(
    @InjectRepository(UTXOEntity)
    private readonly repository: Repository<UTXOEntity>,
  ) {}

  /**
   * Create a new UTXO
   */
  async create(utxoData: Partial<UTXOEntity>): Promise<UTXOEntity> {
    const utxo = this.repository.create(utxoData);
    return await this.repository.save(utxo);
  }

  /**
   * Create multiple UTXOs
   */
  async createMany(utxoDataArray: Partial<UTXOEntity>[]): Promise<UTXOEntity[]> {
    const utxos = this.repository.create(utxoDataArray);
    return await this.repository.save(utxos);
  }

  /**
   * Find unspent UTXOs by address
   */
  async findUnspentByAddress(address: string): Promise<UTXOEntity[]> {
    return await this.repository.find({
      where: { address, isSpent: false },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Get balance for address (sum of unspent UTXOs)
   */
  async getBalance(address: string): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('utxo')
      .select('SUM(utxo.amount)', 'balance')
      .where('utxo.address = :address', { address })
      .andWhere('utxo.isSpent = :isSpent', { isSpent: false })
      .getRawOne();

    return Number(result?.balance || 0);
  }

  /**
   * Find UTXO by transaction hash and output index
   */
  async findByTxHashAndIndex(txHash: string, outputIndex: number): Promise<UTXOEntity | null> {
    return await this.repository.findOne({
      where: { txHash, outputIndex },
    });
  }

  /**
   * Mark UTXO as spent
   */
  async markAsSpent(txHash: string, outputIndex: number, spentInTxHash: string): Promise<void> {
    await this.repository.update(
      { txHash, outputIndex },
      {
        isSpent: true,
        spentInTxHash,
        spentAt: Date.now(),
      },
    );
  }

  /**
   * Mark multiple UTXOs as spent
   */
  async markManyAsSpent(
    utxos: Array<{ txHash: string; outputIndex: number }>,
    spentInTxHash: string,
  ): Promise<void> {
    const spentAt = Date.now();

    for (const utxo of utxos) {
      await this.repository.update(
        { txHash: utxo.txHash, outputIndex: utxo.outputIndex },
        { isSpent: true, spentInTxHash, spentAt },
      );
    }
  }

  /**
   * Find UTXOs by transaction hash
   */
  async findByTxHash(txHash: string): Promise<UTXOEntity[]> {
    return await this.repository.find({
      where: { txHash },
      order: { outputIndex: 'ASC' },
    });
  }

  /**
   * Get total unspent amount across all addresses
   */
  async getTotalUnspent(): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('utxo')
      .select('SUM(utxo.amount)', 'total')
      .where('utxo.isSpent = :isSpent', { isSpent: false })
      .getRawOne();

    return Number(result?.total || 0);
  }

  /**
   * Count unspent UTXOs by address
   */
  async countUnspentByAddress(address: string): Promise<number> {
    return await this.repository.count({
      where: { address, isSpent: false },
    });
  }

  /**
   * Find sufficient UTXOs for amount (for transaction creation)
   */
  async findSufficientUTXOs(
    address: string,
    requiredAmount: number,
  ): Promise<{ utxos: UTXOEntity[]; total: number }> {
    const utxos = await this.findUnspentByAddress(address);
    const selected: UTXOEntity[] = [];
    let total = 0;

    for (const utxo of utxos) {
      selected.push(utxo);
      total += Number(utxo.amount);

      if (total >= requiredAmount) {
        break;
      }
    }

    return { utxos: selected, total };
  }

  /**
   * Get UTXO statistics
   */
  async getStatistics(): Promise<{
    totalUTXOs: number;
    spentUTXOs: number;
    unspentUTXOs: number;
    totalValue: number;
  }> {
    const [totalUTXOs, spentUTXOs, unspentUTXOs] = await Promise.all([
      this.repository.count(),
      this.repository.count({ where: { isSpent: true } }),
      this.repository.count({ where: { isSpent: false } }),
    ]);

    const totalValue = await this.getTotalUnspent();

    return {
      totalUTXOs,
      spentUTXOs,
      unspentUTXOs,
      totalValue,
    };
  }
}
