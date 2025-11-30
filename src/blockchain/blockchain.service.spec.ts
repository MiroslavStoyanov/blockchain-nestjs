import { Test, TestingModule } from '@nestjs/testing';
import { HttpModule } from '@nestjs/axios';
import { BlockchainService } from './blockchain.service';

describe('BlockchainService', () => {
  let service: BlockchainService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [HttpModule],
      providers: [BlockchainService],
    }).compile();

    service = module.get<BlockchainService>(BlockchainService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getChain', () => {
    it('should return the blockchain with genesis block', () => {
      const result = service.getChain();
      expect(result.chain).toHaveLength(1);
      expect(result.length).toBe(1);
      expect(result.chain[0].index).toBe(1);
      expect(result.chain[0].previousHash).toBe('0');
    });
  });

  describe('addTransaction', () => {
    it('should add a new transaction', () => {
      const transactionDto = {
        sender: 'Alice',
        recipient: 'Bob',
        amount: 100,
      };

      const result = service.addTransaction(transactionDto);
      expect(result.blockIndex).toBe(2);
      expect(result.transaction).toEqual(transactionDto);

      const pendingTransactions = service.getPendingTransactions();
      expect(pendingTransactions.transactions).toHaveLength(1);
      expect(pendingTransactions.transactions[0].sender).toBe('Alice');
    });
  });

  describe('mineBlock', () => {
    it('should mine a new block and clear pending transactions', () => {
      // Add a transaction first
      service.addTransaction({
        sender: 'Alice',
        recipient: 'Bob',
        amount: 50,
      });

      const result = service.mineBlock();
      expect(result.index).toBe(2);
      expect(result.transactions).toHaveLength(1);

      const chain = service.getChain();
      expect(chain.length).toBe(2);

      const pendingTransactions = service.getPendingTransactions();
      expect(pendingTransactions.transactions).toHaveLength(0);
    });
  });

  describe('addNodes', () => {
    it('should add new nodes to the network', () => {
      const nodesDto = {
        nodes: ['http://localhost:3001', 'http://localhost:3002'],
      };

      const result = service.addNodes(nodesDto);
      expect(result.totalNodes).toBe(2);
      expect(result.nodes).toContain('localhost:3001');
      expect(result.nodes).toContain('localhost:3002');
    });
  });

  describe('getPendingTransactions', () => {
    it('should return empty array initially', () => {
      const result = service.getPendingTransactions();
      expect(result.transactions).toHaveLength(0);
      expect(result.count).toBe(0);
    });
  });
});
