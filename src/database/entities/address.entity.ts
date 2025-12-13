import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum AddressStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  FLAGGED = 'flagged',
}

@Entity('addresses')
export class AddressEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  @Index()
  address: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  publicKey: string;

  @Column({ type: 'text', nullable: true })
  label: string;

  @Column({ type: 'decimal', precision: 20, scale: 8, default: 0 })
  @Index()
  balance: number;

  @Column({ type: 'bigint', default: 0 })
  totalReceived: number;

  @Column({ type: 'bigint', default: 0 })
  totalSent: number;

  @Column({ type: 'int', default: 0 })
  transactionCount: number;

  @Column({ type: 'timestamp', nullable: true })
  firstSeenAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastActiveAt: Date;

  @Column({
    type: 'enum',
    enum: AddressStatus,
    default: AddressStatus.ACTIVE,
  })
  status: AddressStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
