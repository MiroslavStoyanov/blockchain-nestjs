import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, Index } from 'typeorm';

export enum OrphanStatus {
  ORPHANED = 'orphaned',
  REORGED = 'reorged',
}

@Entity('orphan_blocks')
export class OrphanBlockEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int' })
  @Index()
  index: number;

  @Column({ type: 'varchar', length: 64, unique: true })
  @Index()
  hash: string;

  @Column({ type: 'varchar', length: 64 })
  previousHash: string;

  @Column({ type: 'jsonb' })
  blockData: object;

  @Column({ type: 'timestamp' })
  receivedAt: Date;

  @Column({
    type: 'enum',
    enum: OrphanStatus,
    default: OrphanStatus.ORPHANED,
  })
  status: OrphanStatus;

  @CreateDateColumn()
  createdAt: Date;
}
