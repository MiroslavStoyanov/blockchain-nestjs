import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { TransactionEntity } from './transaction.entity';

@Entity('utxos')
@Index(['address', 'isSpent'])
@Index(['txHash', 'outputIndex'])
export class UTXOEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 64 })
  @Index()
  txHash: string;

  @Column({ type: 'int' })
  outputIndex: number;

  @Column({ type: 'varchar', length: 100 })
  @Index()
  address: string;

  @Column({ type: 'decimal', precision: 20, scale: 8 })
  amount: number;

  @Column({ type: 'boolean', default: false })
  @Index()
  isSpent: boolean;

  @Column({ type: 'varchar', length: 64, nullable: true })
  spentInTxHash: string;

  @Column({ type: 'bigint', nullable: true })
  spentAt: number;

  @Column({ type: 'text', nullable: true })
  scriptPubKey: string;

  @ManyToOne(() => TransactionEntity, (transaction) => transaction.outputs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'transactionId' })
  transaction: TransactionEntity;

  @Column({ type: 'uuid' })
  transactionId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
