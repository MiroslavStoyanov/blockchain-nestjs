import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AddressEntity, AddressStatus } from '../entities/address.entity';

@Injectable()
export class AddressRepository {
  constructor(
    @InjectRepository(AddressEntity)
    private readonly repository: Repository<AddressEntity>,
  ) {}

  /**
   * Create or update address
   */
  async upsert(addressData: Partial<AddressEntity>): Promise<AddressEntity> {
    const existing = await this.repository.findOne({
      where: { address: addressData.address },
    });

    if (existing) {
      await this.repository.update(existing.id, addressData);
      return await this.repository.findOne({ where: { id: existing.id } });
    }

    const address = this.repository.create(addressData);
    return await this.repository.save(address);
  }

  /**
   * Find address by address string
   */
  async findByAddress(address: string): Promise<AddressEntity | null> {
    return await this.repository.findOne({ where: { address } });
  }

  /**
   * Update balance
   */
  async updateBalance(address: string, balance: number): Promise<void> {
    await this.repository.update({ address }, { balance, lastActiveAt: new Date() });
  }

  /**
   * Increment transaction count
   */
  async incrementTransactionCount(address: string): Promise<void> {
    await this.repository.increment({ address }, 'transactionCount', 1);
    await this.repository.update({ address }, { lastActiveAt: new Date() });
  }

  /**
   * Update totals (sent/received)
   */
  async updateTotals(address: string, totalReceived?: number, totalSent?: bigint): Promise<void> {
    const updateData: Partial<AddressEntity> = { lastActiveAt: new Date() };
    if (totalReceived !== undefined) {
      updateData.totalReceived = BigInt(totalReceived);
    }
    if (totalSent !== undefined) {
      updateData.totalSent = BigInt(totalSent);
    }

    await this.repository.update({ address }, updateData);
  }

  /**
   * Get richest addresses
   */
  async findRichest(limit: number = 100): Promise<AddressEntity[]> {
    return await this.repository.find({
      where: { status: AddressStatus.ACTIVE },
      order: { balance: 'DESC' },
      take: limit,
    });
  }

  /**
   * Get most active addresses
   */
  async findMostActive(limit: number = 100): Promise<AddressEntity[]> {
    return await this.repository.find({
      where: { status: AddressStatus.ACTIVE },
      order: { transactionCount: 'DESC' },
      take: limit,
    });
  }

  /**
   * Mark address as flagged
   */
  async flagAddress(address: string): Promise<void> {
    await this.repository.update({ address }, { status: AddressStatus.FLAGGED });
  }

  /**
   * Get total addresses count
   */
  async count(): Promise<number> {
    return await this.repository.count();
  }

  /**
   * Get addresses with balance > 0
   */
  async countWithBalance(): Promise<number> {
    return await this.repository.createQueryBuilder('addr').where('addr.balance > 0').getCount();
  }

  /**
   * Get total supply (sum of all balances)
   */
  async getTotalSupply(): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('addr')
      .select('SUM(addr.balance)', 'total')
      .getRawOne();

    return Number(result?.total || 0);
  }

  /**
   * Search addresses by label
   */
  async searchByLabel(searchTerm: string): Promise<AddressEntity[]> {
    return await this.repository
      .createQueryBuilder('addr')
      .where('addr.label ILIKE :search', { search: `%${searchTerm}%` })
      .getMany();
  }
}
