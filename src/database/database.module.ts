import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import databaseConfig from '../config/database.config';
import {
  BlockEntity,
  TransactionEntity,
  UTXOEntity,
  AddressEntity,
  NetworkNodeEntity,
  BlockchainMetadataEntity,
  MempoolEntity,
  OrphanBlockEntity,
} from './entities';
import { RepositoriesModule } from './repositories/repositories.module';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule.forFeature(databaseConfig)],
      useFactory: (configService: ConfigService) => configService.get('database'),
      inject: [ConfigService],
    }),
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
    RepositoriesModule,
  ],
  exports: [TypeOrmModule, RepositoriesModule],
})
export class DatabaseModule {}
