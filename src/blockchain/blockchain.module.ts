import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { BlockchainController } from './blockchain.controller';
import { BlockchainService } from './blockchain.service';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  imports: [HttpModule, DatabaseModule],
  controllers: [BlockchainController],
  providers: [BlockchainService],
  exports: [BlockchainService],
})
export class BlockchainModule {}
