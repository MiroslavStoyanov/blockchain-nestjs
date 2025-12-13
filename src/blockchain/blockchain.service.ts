import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Blockchain } from './models/blockchain.entity';
import { Block } from './models/block.entity';
import { Transaction } from './models/transaction.entity';
import { AddNodesDto } from './dto/node.dto';
import { CreateTransactionDto } from './dto/transaction.dto';

@Injectable()
export class BlockchainService {
  private readonly logger = new Logger(BlockchainService.name);
  private blockchain: Blockchain;

  constructor(private readonly httpService: HttpService) {
    this.blockchain = new Blockchain();
    this.logger.log('Blockchain initialized');
  }

  /**
   * Get the entire blockchain and its length
   */
  getChain() {
    return {
      chain: this.blockchain.chain,
      length: this.blockchain.getChainLength(),
    };
  }

  /**
   * Mine a new block
   */
  mineBlock() {
    const latestBlock: Block = this.blockchain.getLatestBlock();
    const lastProof: number = latestBlock.proof;
    const proof: number = latestBlock.calculateProofOfWork(lastProof);

    const block = this.blockchain.addBlock(proof, latestBlock.hash);

    this.logger.log(`Block #${block.index} mined successfully`);

    return {
      message: 'A new Block has been mined.',
      index: block.index,
      transactions: block.transactions,
      timestamp: block.timestamp,
      proof: block.proof,
      previousHash: block.previousHash,
      hash: block.hash,
    };
  }

  /**
   * Get all pending transactions
   */
  getPendingTransactions() {
    const transactions: Transaction[] = this.blockchain.currentTransactions;

    return {
      message: 'Fetching pending transactions',
      transactions,
      count: transactions.length,
    };
  }

  /**
   * Add a new transaction to the pending transactions list
   */
  addTransaction(createTransactionDto: CreateTransactionDto) {
    const { sender, recipient, amount } = createTransactionDto;

    const index = this.blockchain.addNewTransaction(sender, recipient, amount);

    this.logger.log(`Transaction added: ${sender} -> ${recipient} (${amount})`);

    return {
      message: `New transaction will be added to block number ${index}`,
      blockIndex: index,
      transaction: { sender, recipient, amount },
    };
  }

  /**
   * Add new nodes to the blockchain network
   */
  addNodes(addNodesDto: AddNodesDto) {
    const { nodes } = addNodesDto;

    for (const node of nodes) {
      this.blockchain.addNewNode(node);
    }

    this.logger.log(`Added ${nodes.length} node(s) to the network`);

    return {
      message: 'New nodes have been added to the blockchain',
      nodes: this.blockchain.network.getNodes(),
      totalNodes: this.blockchain.network.getNodes().length,
    };
  }

  /**
   * Resolve conflicts between blockchain nodes using the "Longest Chain" rule
   */
  async resolveConflicts() {
    let newChain: Block[] = null;
    let maxLength = this.blockchain.chain.length;

    const nodes = this.blockchain.network.getNodes();

    this.logger.log(`Checking ${nodes.length} node(s) for conflicts...`);

    for (const node of nodes) {
      try {
        const response = await firstValueFrom(this.httpService.get(`http://${node}/chain`));
        const nodeBlockchain: { chain: Block[]; length: number } = response.data;

        if (
          nodeBlockchain.length > maxLength &&
          this.blockchain.isChainValid(nodeBlockchain.chain)
        ) {
          maxLength = nodeBlockchain.length;
          newChain = nodeBlockchain.chain;
          this.logger.log(`Found longer valid chain at node ${node}`);
        }
      } catch (error) {
        this.logger.warn(`Failed to fetch blockchain from node ${node}`, error.message);
      }
    }

    if (newChain) {
      this.blockchain.chain = newChain;
      this.logger.log('Blockchain replaced with longer chain');

      return {
        message: 'The chain has been replaced',
        chain: this.blockchain.chain,
        length: this.blockchain.chain.length,
      };
    }

    this.logger.log('Current chain is authoritative');

    return {
      message: 'The chain is authoritative and is not replaced',
      chain: this.blockchain.chain,
      length: this.blockchain.chain.length,
    };
  }

  /**
   * Get the current blockchain instance (for testing purposes)
   */
  getBlockchainInstance(): Blockchain {
    return this.blockchain;
  }
}
