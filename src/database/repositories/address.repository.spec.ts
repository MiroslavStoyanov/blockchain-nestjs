import { AddressRepository } from './address.repository';
import { createMockRepository, createQueryBuilderMock } from '../../test/utils/mock-repository';

describe('AddressRepository', () => {
  let repo: ReturnType<typeof createMockRepository>;
  let addressRepository: AddressRepository;

  beforeEach(() => {
    repo = createMockRepository();
    addressRepository = new AddressRepository(repo as any);
  });

  it('upsert creates when not existing', async () => {
    const data = { address: 'addr1' };
    repo.findOne.mockResolvedValue(null);
    repo.create.mockReturnValue(data);
    repo.save.mockResolvedValue({ id: '1', ...data });

    const res = await addressRepository.upsert(data as any);

    expect(repo.findOne).toHaveBeenCalledWith({ where: { address: data.address } });
    expect(repo.create).toHaveBeenCalledWith(data);
    expect(res).toEqual({ id: '1', ...data });
  });

  it('upsert updates when existing', async () => {
    const existing = { id: '1', address: 'addr1' };
    repo.findOne.mockResolvedValue(existing);
    repo.update.mockResolvedValue(undefined);
    repo.findOne.mockResolvedValueOnce(existing);

    await addressRepository.upsert({ address: 'addr1', balance: 100 } as any);

    expect(repo.update).toHaveBeenCalledWith(existing.id, { address: 'addr1', balance: 100 });
  });

  it('updateBalance updates with lastActiveAt', async () => {
    await addressRepository.updateBalance('addr1', 500);
    expect(repo.update).toHaveBeenCalled();
  });

  it('incrementTransactionCount increments and updates lastActiveAt', async () => {
    repo.increment.mockResolvedValue(undefined);
    repo.update.mockResolvedValue(undefined);

    await addressRepository.incrementTransactionCount('addr1');

    expect(repo.increment).toHaveBeenCalledWith({ address: 'addr1' }, 'transactionCount', 1);
    expect(repo.update).toHaveBeenCalled();
  });

  it('updateTotals converts numbers to BigInt', async () => {
    await addressRepository.updateTotals('addr1', 1000, 2000 as any);

    expect(repo.update).toHaveBeenCalledWith(
      { address: 'addr1' },
      expect.objectContaining({ totalReceived: BigInt(1000), totalSent: BigInt(2000) }),
    );
  });

  it('countWithBalance uses createQueryBuilder getCount', async () => {
    const qb = createQueryBuilderMock({ getCount: jest.fn().mockResolvedValue(42) });
    repo.createQueryBuilder.mockReturnValue(qb);

    const c = await addressRepository.countWithBalance();
    expect(c).toBe(42);
  });

  it('getTotalSupply returns number from getRawOne', async () => {
    const qb = createQueryBuilderMock({
      getRawOne: jest.fn().mockResolvedValue({ total: '12345' }),
    });
    repo.createQueryBuilder.mockReturnValue(qb);

    const total = await addressRepository.getTotalSupply();
    expect(total).toBe(12345);
  });

  it('searchByLabel returns matching addresses', async () => {
    const qb = createQueryBuilderMock({ getMany: jest.fn().mockResolvedValue([{ address: 'a' }]) });
    repo.createQueryBuilder.mockReturnValue(qb);

    const res = await addressRepository.searchByLabel('foo');
    expect(res).toEqual([{ address: 'a' }]);
  });
});
