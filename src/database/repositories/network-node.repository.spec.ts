import { NetworkNodeRepository } from './network-node.repository';
import { createMockRepository, createQueryBuilderMock } from '../../test/utils/mock-repository';

describe('NetworkNodeRepository', () => {
  let repo: ReturnType<typeof createMockRepository>;
  let nr: NetworkNodeRepository;

  beforeEach(() => {
    repo = createMockRepository();
    nr = new NetworkNodeRepository(repo as any);
  });

  it('upsert creates when not existing', async () => {
    repo.findOne.mockResolvedValue(null);
    repo.create.mockReturnValue({ url: 'u1' });
    repo.save.mockResolvedValue({ id: '1', url: 'u1' });

    const res = await nr.upsert({ url: 'u1' } as any);
    expect(res).toEqual({ id: '1', url: 'u1' });
  });

  it('upsert updates when existing', async () => {
    const existing = { id: '1', url: 'u1' };
    repo.findOne.mockResolvedValue(existing);
    repo.update.mockResolvedValue(undefined);

    await nr.upsert({ url: 'u1', reputation: 10 } as any);
    expect(repo.update).toHaveBeenCalledWith(existing.id, { url: 'u1', reputation: 10 });
  });

  it('autoBanUnreliableNodes returns affected count', async () => {
    repo.update.mockResolvedValue({ affected: 5 } as any);
    const affected = await nr.autoBanUnreliableNodes(10);
    expect(affected).toBe(5);
  });

  it('markInactiveNodes returns affected count', async () => {
    const qb = createQueryBuilderMock({ execute: jest.fn().mockResolvedValue({ affected: 2 }) });
    repo.createQueryBuilder.mockReturnValue(qb);

    const a = await nr.markInactiveNodes(30);
    expect(a).toBe(2);
  });

  it('getStatistics aggregates counts and average latency', async () => {
    repo.count
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(6)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(2);
    const qb = createQueryBuilderMock({ getRawOne: jest.fn().mockResolvedValue({ avg: '200' }) });
    repo.createQueryBuilder.mockReturnValue(qb);

    const s = await nr.getStatistics();
    expect(s.total).toBe(10);
    expect(s.averageLatency).toBe(200);
  });
});
