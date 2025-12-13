import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

@Entity('mempool')
@Index(['feePerByte'])
@Index(['priority'])
export class MempoolEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 64, unique: true })
  @Index()
  txHash: string;

  @Column({ type: 'jsonb' })
  transactionData: object;

  @Column({ type: 'decimal', precision: 20, scale: 8 })
  fee: number;

  @Column({ type: 'decimal', precision: 20, scale: 8 })
  @Index()
  feePerByte: number;

  @Column({ type: 'int', default: 0 })
  @Index()
  priority: number;

  @Column({ type: 'bigint' })
  receivedAt: number;

  @Column({ type: 'int', default: 0 })
  size: number;

  @Column({ type: 'timestamp', nullable: true })
  expiresAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
