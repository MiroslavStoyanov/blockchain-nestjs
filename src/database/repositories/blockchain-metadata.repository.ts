import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BlockchainMetadataEntity } from '../entities/blockchain-metadata.entity';

@Injectable()
export class BlockchainMetadataRepository {
  constructor(
    @InjectRepository(BlockchainMetadataEntity)
    private readonly repository: Repository<BlockchainMetadataEntity>,
  ) {}

  /**
   * Set a metadata value
   */
  async set(
    key: string,
    value: string,
    type?: string,
    description?: string,
  ): Promise<BlockchainMetadataEntity> {
    const existing = await this.repository.findOne({ where: { key } });

    if (existing) {
      await this.repository.update(existing.id, { value, type, description });
      return await this.repository.findOne({ where: { id: existing.id } });
    }

    const metadata = this.repository.create({ key, value, type, description });
    return await this.repository.save(metadata);
  }

  /**
   * Get a metadata value
   */
  async get(key: string): Promise<string | null> {
    const metadata = await this.repository.findOne({ where: { key } });
    return metadata?.value || null;
  }

  /**
   * Get metadata entity
   */
  async getEntity(key: string): Promise<BlockchainMetadataEntity | null> {
    return await this.repository.findOne({ where: { key } });
  }

  /**
   * Get as number
   */
  async getNumber(key: string): Promise<number> {
    const value = await this.get(key);
    return value ? Number(value) : 0;
  }

  /**
   * Get as boolean
   */
  async getBoolean(key: string): Promise<boolean> {
    const value = await this.get(key);
    return value === 'true';
  }

  /**
   * Get as JSON
   */
  async getJSON<T>(key: string): Promise<T | null> {
    const value = await this.get(key);
    if (!value) return null;

    try {
      return JSON.parse(value) as T;
    } catch {
      return null;
    }
  }

  /**
   * Increment a numeric value
   */
  async increment(key: string, amount: number = 1): Promise<void> {
    const current = await this.getNumber(key);
    await this.set(key, String(current + amount), 'number');
  }

  /**
   * Decrement a numeric value
   */
  async decrement(key: string, amount: number = 1): Promise<void> {
    const current = await this.getNumber(key);
    await this.set(key, String(Math.max(0, current - amount)), 'number');
  }

  /**
   * Delete metadata
   */
  async delete(key: string): Promise<void> {
    await this.repository.delete({ key });
  }

  /**
   * Get all metadata
   */
  async findAll(): Promise<BlockchainMetadataEntity[]> {
    return await this.repository.find({ order: { key: 'ASC' } });
  }

  /**
   * Get metadata by type
   */
  async findByType(type: string): Promise<BlockchainMetadataEntity[]> {
    return await this.repository.find({
      where: { type },
      order: { key: 'ASC' },
    });
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    const count = await this.repository.count({ where: { key } });
    return count > 0;
  }

  /**
   * Get multiple keys at once
   */
  async getMany(keys: string[]): Promise<Record<string, string>> {
    const metadata = await this.repository
      .createQueryBuilder('meta')
      .where('meta.key IN (:...keys)', { keys })
      .getMany();

    const result: Record<string, string> = {};
    metadata.forEach((m) => {
      result[m.key] = m.value;
    });

    return result;
  }

  /**
   * Set multiple values at once
   */
  async setMany(entries: Array<{ key: string; value: string; type?: string }>): Promise<void> {
    for (const entry of entries) {
      await this.set(entry.key, entry.value, entry.type);
    }
  }
}
