import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { NetworkNodeEntity, NodeStatus } from '../entities/network-node.entity';

@Injectable()
export class NetworkNodeRepository {
  constructor(
    @InjectRepository(NetworkNodeEntity)
    private readonly repository: Repository<NetworkNodeEntity>,
  ) {}

  /**
   * Create or update a network node
   */
  async upsert(nodeData: Partial<NetworkNodeEntity>): Promise<NetworkNodeEntity> {
    const existing = await this.repository.findOne({
      where: { url: nodeData.url },
    });

    if (existing) {
      await this.repository.update(existing.id, nodeData);
      return await this.repository.findOne({ where: { id: existing.id } });
    }

    const node = this.repository.create(nodeData);
    return await this.repository.save(node);
  }

  /**
   * Find node by URL
   */
  async findByUrl(url: string): Promise<NetworkNodeEntity | null> {
    return await this.repository.findOne({ where: { url } });
  }

  /**
   * Get all active nodes
   */
  async findActive(): Promise<NetworkNodeEntity[]> {
    return await this.repository.find({
      where: { status: NodeStatus.ACTIVE },
      order: { reputation: 'DESC', latency: 'ASC' },
    });
  }

  /**
   * Get all nodes with pagination
   */
  async findAll(
    page: number = 1,
    limit: number = 50,
  ): Promise<{ nodes: NetworkNodeEntity[]; total: number }> {
    const [nodes, total] = await this.repository.findAndCount({
      order: { reputation: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { nodes, total };
  }

  /**
   * Update node status
   */
  async updateStatus(url: string, status: NodeStatus): Promise<void> {
    await this.repository.update({ url }, { status, lastCheckedAt: new Date() });
  }

  /**
   * Update node last seen timestamp
   */
  async updateLastSeen(url: string): Promise<void> {
    await this.repository.update({ url }, { lastSeenAt: new Date(), lastCheckedAt: new Date() });
  }

  /**
   * Update node block height
   */
  async updateBlockHeight(url: string, blockHeight: number): Promise<void> {
    await this.repository.update({ url }, { blockHeight, lastSeenAt: new Date() });
  }

  /**
   * Increment failure count
   */
  async incrementFailureCount(url: string): Promise<void> {
    await this.repository.increment({ url }, 'failureCount', 1);
    await this.repository.update({ url }, { lastCheckedAt: new Date() });
  }

  /**
   * Reset failure count
   */
  async resetFailureCount(url: string): Promise<void> {
    await this.repository.update({ url }, { failureCount: 0, lastSeenAt: new Date() });
  }

  /**
   * Update reputation
   */
  async updateReputation(url: string, reputation: number): Promise<void> {
    await this.repository.update({ url }, { reputation });
  }

  /**
   * Ban node
   */
  async banNode(url: string): Promise<void> {
    await this.repository.update({ url }, { status: NodeStatus.BANNED, lastCheckedAt: new Date() });
  }

  /**
   * Auto-ban nodes with high failure count
   */
  async autoBanUnreliableNodes(failureThreshold: number = 10): Promise<number> {
    const result = await this.repository.update(
      {
        failureCount: LessThan(failureThreshold),
        status: NodeStatus.ACTIVE,
      },
      { status: NodeStatus.BANNED },
    );

    return result.affected || 0;
  }

  /**
   * Mark inactive nodes (not seen for X minutes)
   */
  async markInactiveNodes(minutesThreshold: number = 30): Promise<number> {
    const thresholdDate = new Date(Date.now() - minutesThreshold * 60 * 1000);

    const result = await this.repository
      .createQueryBuilder()
      .update(NetworkNodeEntity)
      .set({ status: NodeStatus.INACTIVE })
      .where('lastSeenAt < :thresholdDate', { thresholdDate })
      .andWhere('status = :status', { status: NodeStatus.ACTIVE })
      .execute();

    return result.affected || 0;
  }

  /**
   * Get best nodes (by reputation and latency)
   */
  async findBestNodes(limit: number = 10): Promise<NetworkNodeEntity[]> {
    return await this.repository.find({
      where: { status: NodeStatus.ACTIVE },
      order: { reputation: 'DESC', latency: 'ASC' },
      take: limit,
    });
  }

  /**
   * Get node statistics
   */
  async getStatistics(): Promise<{
    total: number;
    active: number;
    inactive: number;
    banned: number;
    averageLatency: number;
  }> {
    const [total, active, inactive, banned] = await Promise.all([
      this.repository.count(),
      this.repository.count({ where: { status: NodeStatus.ACTIVE } }),
      this.repository.count({ where: { status: NodeStatus.INACTIVE } }),
      this.repository.count({ where: { status: NodeStatus.BANNED } }),
    ]);

    const avgResult = await this.repository
      .createQueryBuilder('node')
      .select('AVG(node.latency)', 'avg')
      .where('node.status = :status', { status: NodeStatus.ACTIVE })
      .getRawOne();

    return {
      total,
      active,
      inactive,
      banned,
      averageLatency: Math.round(avgResult?.avg || 0),
    };
  }

  /**
   * Delete node
   */
  async delete(url: string): Promise<void> {
    await this.repository.delete({ url });
  }

  /**
   * Count nodes by status
   */
  async countByStatus(status: NodeStatus): Promise<number> {
    return await this.repository.count({ where: { status } });
  }
}
