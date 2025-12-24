import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  BlockEntity,
  TransactionEntity,
  UTXOEntity,
  AddressEntity,
  NetworkNodeEntity,
  BlockchainMetadataEntity,
  MempoolEntity,
  OrphanBlockEntity,
} from '../entities';
import {
  BlockRepository,
  TransactionRepository,
  UTXORepository,
  AddressRepository,
  NetworkNodeRepository,
  BlockchainMetadataRepository,
  MempoolRepository,
} from './index';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BlockEntity,
      TransactionEntity,
      UTXOEntity,
      AddressEntity,
      NetworkNodeEntity,
      BlockchainMetadataEntity,
      MempoolEntity,
      OrphanBlockEntity,
    ]),
  ],
  providers: [
    BlockRepository,
    TransactionRepository,
    UTXORepository,
    AddressRepository,
    NetworkNodeRepository,
    BlockchainMetadataRepository,
    MempoolRepository,
  ],
  exports: [
    BlockRepository,
    TransactionRepository,
    UTXORepository,
    AddressRepository,
    NetworkNodeRepository,
    BlockchainMetadataRepository,
    MempoolRepository,
  ],
})
export class RepositoriesModule {}
