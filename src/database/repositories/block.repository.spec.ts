import { BlockRepository } from './block.repository';
import { createMockRepository, createQueryBuilderMock } from '../../test/utils/mock-repository';
import { BlockEntity } from '../entities/block.entity';

describe('BlockRepository', () => {
  let repo: ReturnType<typeof createMockRepository>;
  let blockRepository: BlockRepository;

  beforeEach(() => {
    repo = createMockRepository();
    blockRepository = new BlockRepository(repo as any);
  });

  it('create should create and save block', async () => {
    const data = { hash: 'h1', index: 1 } as Partial<BlockEntity>;
    repo.create.mockReturnValue(data);
    repo.save.mockResolvedValue({ id: '1', ...data });

    const res = await blockRepository.create(data);

    expect(repo.create).toHaveBeenCalledWith(data);
    expect(repo.save).toHaveBeenCalledWith(data);
    expect(res).toEqual({ id: '1', ...data });
  });

  it('findByHash should return block when found', async () => {
    const block = { hash: 'h1' } as any;
    repo.findOne.mockResolvedValue(block);

    const res = await blockRepository.findByHash('h1');

    expect(repo.findOne).toHaveBeenCalled();
    expect(res).toEqual(block);
  });

  it('getChainHeight returns numeric height and handles no result', async () => {
    const qb = createQueryBuilderMock({
      getRawOne: jest.fn().mockResolvedValue({ height: '123' }),
    });
    repo.createQueryBuilder.mockReturnValue(qb);

    const h = await blockRepository.getChainHeight();
    expect(h).toBe(123);

    qb.getRawOne.mockResolvedValue(null);
    const h2 = await blockRepository.getChainHeight();
    expect(h2).toBe(0);
  });

  it('findInRange returns blocks', async () => {
    const blocks = [{ index: 1 }, { index: 2 }];
    repo.find.mockResolvedValue(blocks as any);

    const res = await blockRepository.findInRange(1, 2);
    expect(repo.find).toHaveBeenCalled();
    expect(res).toEqual(blocks);
  });

  it('getAverageBlockTime returns 0 if fewer than 2 blocks', async () => {
    repo.find.mockResolvedValue([{ timestamp: Date.now() }] as any);
    const avg = await blockRepository.getAverageBlockTime(10);
    expect(avg).toBe(0);
  });

  it('getAverageBlockTime computes average seconds', async () => {
    const now = Date.now();
    const blocks = [{ timestamp: now }, { timestamp: now - 60000 }, { timestamp: now - 120000 }];
    repo.find.mockResolvedValue(blocks as any);

    const avg = await blockRepository.getAverageBlockTime(10);
    // differences: 60000 and 60000 -> average 60000 ms -> 60 seconds
    expect(avg).toBe(60);
  });
});
