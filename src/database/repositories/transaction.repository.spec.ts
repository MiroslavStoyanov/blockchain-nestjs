import { TransactionRepository } from './transaction.repository';
import { createMockRepository, createQueryBuilderMock } from '../../test/utils/mock-repository';
import { TransactionStatus } from '../entities/transaction.entity';

describe('TransactionRepository', () => {
  let repo: ReturnType<typeof createMockRepository>;
  let txRepo: TransactionRepository;

  beforeEach(() => {
    repo = createMockRepository();
    txRepo = new TransactionRepository(repo as any);
  });

  it('create saves transaction', async () => {
    const data = { txHash: 'tx1' };
    repo.create.mockReturnValue(data);
    repo.save.mockResolvedValue({ id: '1', ...data });

    const res = await txRepo.create(data as any);
    expect(repo.create).toHaveBeenCalledWith(data);
    expect(repo.save).toHaveBeenCalledWith(data);
    expect(res).toEqual({ id: '1', ...data });
  });

  it('findByAddress uses query builder', async () => {
    const qb = createQueryBuilderMock({ getMany: jest.fn().mockResolvedValue([{ txHash: 't1' }]) });
    repo.createQueryBuilder.mockReturnValue(qb);

    const res = await txRepo.findByAddress('addr1', 10);
    expect(res).toEqual([{ txHash: 't1' }]);
  });

  it('updateStatus sets block details when provided', async () => {
    await txRepo.updateStatus('tx1', TransactionStatus.CONFIRMED, 'block1', 5);

    expect(repo.update).toHaveBeenCalledWith(
      { txHash: 'tx1' },
      expect.objectContaining({
        status: TransactionStatus.CONFIRMED,
        blockId: 'block1',
        blockIndex: 5,
      }),
    );
  });

  it('existsByHash returns true when count > 0', async () => {
    repo.count.mockResolvedValue(1);
    const exists = await txRepo.existsByHash('tx1');
    expect(exists).toBe(true);

    repo.count.mockResolvedValue(0);
    const exists2 = await txRepo.existsByHash('tx2');
    expect(exists2).toBe(false);
  });

  it('countByAddress uses getCount', async () => {
    const qb = createQueryBuilderMock({ getCount: jest.fn().mockResolvedValue(7) });
    repo.createQueryBuilder.mockReturnValue(qb);

    const c = await txRepo.countByAddress('addr1');
    expect(c).toBe(7);
  });

  it('getTotalVolumeByAddress returns sent and received', async () => {
    const qb1 = createQueryBuilderMock({
      getRawOne: jest.fn().mockResolvedValue({ total: '100' }),
    });
    const qb2 = createQueryBuilderMock({
      getRawOne: jest.fn().mockResolvedValue({ total: '200' }),
    });

    // Need to have repository.createQueryBuilder return different mocks for separate calls
    repo.createQueryBuilder.mockImplementationOnce(() => qb1).mockImplementationOnce(() => qb2);

    const res = await txRepo.getTotalVolumeByAddress('addr1');
    expect(res.sent).toBe(100);
    expect(res.received).toBe(200);
  });

  it('findRecent returns transactions and total', async () => {
    const arr: any[] = [{ txHash: 't1' }];
    repo.findAndCount.mockResolvedValue([arr, 1]);

    const res = await txRepo.findRecent(1, 10);
    expect(res.transactions).toEqual(arr);
    expect(res.total).toBe(1);
  });
});
