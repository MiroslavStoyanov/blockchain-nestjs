import { Test, TestingModule } from '@nestjs/testing';
import { HttpModule } from '@nestjs/axios';
import { BlockchainController } from './blockchain.controller';
import { BlockchainService } from './blockchain.service';

describe('BlockchainController', () => {
  let controller: BlockchainController;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  let service: BlockchainService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [HttpModule],
      controllers: [BlockchainController],
      providers: [BlockchainService],
    }).compile();

    controller = module.get<BlockchainController>(BlockchainController);
    service = module.get<BlockchainService>(BlockchainService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getBlockchain', () => {
    it('should return the blockchain', () => {
      const result = controller.getBlockchain();
      expect(result).toHaveProperty('chain');
      expect(result).toHaveProperty('length');
      expect(result.chain).toHaveLength(1);
    });
  });

  describe('addNewTransaction', () => {
    it('should add a new transaction', () => {
      const transactionDto = {
        sender: 'Alice',
        recipient: 'Bob',
        amount: 100,
      };

      const result = controller.addNewTransaction(transactionDto);
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('blockIndex');
      expect(result.blockIndex).toBe(2);
    });
  });

  describe('mineNewBlock', () => {
    it('should mine a new block', () => {
      const result = controller.mineNewBlock();
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('index');
      expect(result).toHaveProperty('proof');
      expect(result).toHaveProperty('hash');
    });
  });

  describe('getPendingTransactions', () => {
    it('should return pending transactions', () => {
      const result = controller.getPendingTransactions();
      expect(result).toHaveProperty('transactions');
      expect(result).toHaveProperty('count');
      expect(Array.isArray(result.transactions)).toBe(true);
    });
  });

  describe('addNewNode', () => {
    it('should add new nodes', () => {
      const nodesDto = {
        nodes: ['http://localhost:3001'],
      };

      const result = controller.addNewNode(nodesDto);
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('nodes');
      expect(result).toHaveProperty('totalNodes');
    });
  });
});
