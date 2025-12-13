import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BlockEntity } from './block.entity';
import { UTXOEntity } from './utxo.entity';

export enum TransactionStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  FAILED = 'failed',
}

@Entity('transactions')
@Index(['sender', 'timestamp'])
@Index(['recipient', 'timestamp'])
export class TransactionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 64, unique: true })
  @Index()
  txHash: string;

  @Column({ type: 'varchar', length: 100 })
  @Index()
  sender: string;

  @Column({ type: 'varchar', length: 100 })
  @Index()
  recipient: string;

  @Column({ type: 'decimal', precision: 20, scale: 8 })
  amount: number;

  @Column({ type: 'decimal', precision: 20, scale: 8, default: 0 })
  fee: number;

  @Column({ type: 'bigint' })
  timestamp: number;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.PENDING,
  })
  @Index()
  status: TransactionStatus;

  @Column({ type: 'int', nullable: true })
  blockIndex: number;

  @Column({ type: 'text', nullable: true })
  signature: string;

  @Column({ type: 'text', nullable: true })
  data: string;

  @Column({ type: 'int', default: 0 })
  confirmations: number;

  @Column({ type: 'int', nullable: true })
  nonce: number;

  @ManyToOne(() => BlockEntity, (block) => block.transactions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'blockId' })
  block: BlockEntity;

  @Column({ type: 'uuid', nullable: true })
  blockId: string;

  @OneToMany(() => UTXOEntity, (utxo) => utxo.transaction, {
    cascade: true,
  })
  outputs: UTXOEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
