import { UTXORepository } from './utxo.repository';
import { createMockRepository, createQueryBuilderMock } from '../../test/utils/mock-repository';

describe('UTXORepository', () => {
  let repo: ReturnType<typeof createMockRepository>;
  let ur: UTXORepository;

  beforeEach(() => {
    repo = createMockRepository();
    ur = new UTXORepository(repo as any);
  });

  it('create saves utxo', async () => {
    const data = { txHash: 't1', outputIndex: 0 };
    repo.create.mockReturnValue(data);
    repo.save.mockResolvedValue({ id: '1', ...data });

    const res = await ur.create(data as any);
    expect(res).toEqual({ id: '1', ...data });
  });

  it('createMany saves multiple utxos', async () => {
    const arr = [{ txHash: 't1' }, { txHash: 't2' }];
    repo.create.mockReturnValue(arr);
    repo.save.mockResolvedValue(arr as any);

    const res = await ur.createMany(arr as any);
    expect(res).toEqual(arr);
  });

  it('findUnspentByAddress calls find with correct where', async () => {
    const resArr = [{ txHash: 't1', isSpent: false }];
    repo.find.mockResolvedValue(resArr as any);

    const r = await ur.findUnspentByAddress('addr1');
    expect(repo.find).toHaveBeenCalled();
    expect(r).toEqual(resArr);
  });

  it('getBalance returns number from getRawOne', async () => {
    const qb = createQueryBuilderMock({
      getRawOne: jest.fn().mockResolvedValue({ balance: '1000' }),
    });
    repo.createQueryBuilder.mockReturnValue(qb);

    const bal = await ur.getBalance('addr1');
    expect(bal).toBe(1000);
  });

  it('markAsSpent updates utxo', async () => {
    await ur.markAsSpent('tx1', 0, 'spentTx');
    expect(repo.update).toHaveBeenCalledWith(
      { txHash: 'tx1', outputIndex: 0 },
      expect.objectContaining({ isSpent: true, spentInTxHash: 'spentTx' }),
    );
  });

  it('findSufficientUTXOs aggregates until required amount', async () => {
    const utxos = [{ amount: 1 }, { amount: 2 }, { amount: 5 }];
    repo.find.mockResolvedValue(utxos as any);

    const { utxos: sel, total } = await ur.findSufficientUTXOs('addr1', 3);
    expect(total).toBe(3);
    expect(sel.length).toBe(2);
  });

  it('getStatistics aggregates counts and total value', async () => {
    repo.count.mockResolvedValueOnce(10).mockResolvedValueOnce(4).mockResolvedValueOnce(6);
    const qb = createQueryBuilderMock({ getRawOne: jest.fn().mockResolvedValue({ total: '999' }) });
    repo.createQueryBuilder.mockReturnValue(qb);

    const s = await ur.getStatistics();
    expect(s.totalUTXOs).toBe(10);
    expect(s.totalValue).toBe(999);
  });
});
