import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { TransactionEntity } from './transaction.entity';

@Entity('blocks')
@Index(['index', 'isMainChain'])
export class BlockEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int', unique: true })
  @Index()
  index: number;

  @Column({ type: 'varchar', length: 64, unique: true })
  @Index()
  hash: string;

  @Column({ type: 'varchar', length: 64 })
  @Index()
  previousHash: string;

  @Column({ type: 'bigint' })
  timestamp: number;

  @Column({ type: 'int' })
  proof: number;

  @Column({ type: 'int', default: 0 })
  difficulty: number;

  @Column({ type: 'int', default: 0 })
  nonce: number;

  @Column({ type: 'varchar', length: 64, nullable: true })
  merkleRoot: string;

  @Column({ type: 'int', default: 0 })
  transactionCount: number;

  @Column({ type: 'int', default: 0 })
  size: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  minerAddress: string;

  @Column({ type: 'decimal', precision: 20, scale: 8, default: 0 })
  reward: number;

  @Column({ type: 'boolean', default: true })
  isMainChain: boolean;

  @Column({ type: 'int', default: 0 })
  confirmations: number;

  @Column({ type: 'timestamp' })
  @Index()
  blockTime: Date;

  @OneToMany(() => TransactionEntity, (transaction) => transaction.block, {
    cascade: true,
  })
  transactions: TransactionEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
