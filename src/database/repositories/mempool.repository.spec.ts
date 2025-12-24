import { MempoolRepository } from './mempool.repository';
import { createMockRepository, createQueryBuilderMock } from '../../test/utils/mock-repository';

describe('MempoolRepository', () => {
  let repo: ReturnType<typeof createMockRepository>;
  let memRepo: MempoolRepository;

  beforeEach(() => {
    repo = createMockRepository();
    memRepo = new MempoolRepository(repo as any);
  });

  it('add saves mempool entry', async () => {
    const data = { txHash: 'tx1' };
    repo.create.mockReturnValue(data);
    repo.save.mockResolvedValue({ id: '1', ...data });

    const res = await memRepo.add(data as any);
    expect(repo.create).toHaveBeenCalledWith(data);
    expect(repo.save).toHaveBeenCalledWith(data);
    expect(res).toEqual({ id: '1', ...data });
  });

  it('findByTxHash delegates to findOne', async () => {
    repo.findOne.mockResolvedValue({ txHash: 'tx1' });
    const r = await memRepo.findByTxHash('tx1');
    expect(repo.findOne).toHaveBeenCalledWith({ where: { txHash: 'tx1' } });
    expect(r).toEqual({ txHash: 'tx1' });
  });

  it('findTopByFee uses take and order', async () => {
    repo.find.mockResolvedValue([{ txHash: 't1' }]);
    const res = await memRepo.findTopByFee(5);
    expect(repo.find).toHaveBeenCalled();
    expect(res).toEqual([{ txHash: 't1' }]);
  });

  it('removeMany and removeExpired return affected count', async () => {
    const qbDelete = createQueryBuilderMock({
      execute: jest.fn().mockResolvedValue({ affected: 3 }),
    });
    repo.createQueryBuilder.mockReturnValue(qbDelete);

    await memRepo.removeMany(['a', 'b']);
    expect(repo.createQueryBuilder).toHaveBeenCalled();

    const expired = await memRepo.removeExpired();
    expect(expired).toBe(3);
  });

  it('getTotalFees returns numeric total', async () => {
    const qb = createQueryBuilderMock({ getRawOne: jest.fn().mockResolvedValue({ total: '500' }) });
    repo.createQueryBuilder.mockReturnValue(qb);

    const t = await memRepo.getTotalFees();
    expect(t).toBe(500);
  });

  it('getStatistics returns composed stats', async () => {
    repo.count.mockResolvedValue(2);
    const qb = createQueryBuilderMock({
      getRawOne: jest.fn().mockResolvedValue({
        totalFees: '100',
        avgFee: '50',
        avgFeePerByte: '1.5',
        totalSize: '1000',
      }),
    });
    repo.createQueryBuilder.mockReturnValue(qb);

    const s = await memRepo.getStatistics();
    expect(s.count).toBe(2);
    expect(s.totalFees).toBe(100);
    expect(s.averageFeePerByte).toBe(1.5);
  });
});
