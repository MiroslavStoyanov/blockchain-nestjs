import { BlockchainMetadataRepository } from './blockchain-metadata.repository';
import { createMockRepository, createQueryBuilderMock } from '../../test/utils/mock-repository';

describe('BlockchainMetadataRepository', () => {
  let repo: ReturnType<typeof createMockRepository>;
  let br: BlockchainMetadataRepository;

  beforeEach(() => {
    repo = createMockRepository();
    br = new BlockchainMetadataRepository(repo as any);
  });

  it('set creates new when not existing', async () => {
    repo.findOne.mockResolvedValue(null);
    repo.create.mockReturnValue({ key: 'k', value: 'v' });
    repo.save.mockResolvedValue({ id: '1', key: 'k', value: 'v' });

    const res = await br.set('k', 'v');
    expect(repo.save).toHaveBeenCalled();
    expect(res).toEqual({ id: '1', key: 'k', value: 'v' });
  });

  it('set updates when exists', async () => {
    const existing = { id: '1', key: 'k', value: 'old' };
    repo.findOne.mockResolvedValue(existing);
    repo.update.mockResolvedValue(undefined);
    repo.findOne.mockResolvedValueOnce(existing);

    await br.set('k', 'new', 'string', 'desc');
    expect(repo.update).toHaveBeenCalledWith(existing.id, {
      value: 'new',
      type: 'string',
      description: 'desc',
    });
  });

  it('get returns value or null', async () => {
    repo.findOne.mockResolvedValue({ value: 'v' });
    const v = await br.get('k');
    expect(v).toBe('v');

    repo.findOne.mockResolvedValue(null);
    const v2 = await br.get('no');
    expect(v2).toBeNull();
  });

  it('getNumber/getBoolean/getJSON behaviors', async () => {
    repo.findOne.mockResolvedValue({ value: '42' });
    const n = await br.getNumber('k');
    expect(n).toBe(42);

    repo.findOne.mockResolvedValue({ value: 'true' });
    const b = await br.getBoolean('k');
    expect(b).toBe(true);

    repo.findOne.mockResolvedValue({ value: '{"a":1}' });
    const j = await br.getJSON('k');
    expect(j).toEqual({ a: 1 });

    repo.findOne.mockResolvedValue({ value: 'notjson' });
    const j2 = await br.getJSON('k');
    expect(j2).toBeNull();
  });

  it('increment and decrement modify numeric value', async () => {
    jest.spyOn(br, 'getNumber').mockResolvedValueOnce(10);
    const spySet = jest.spyOn(br, 'set').mockResolvedValue({} as any);

    await br.increment('k', 2);
    expect(spySet).toHaveBeenCalledWith('k', '12', 'number');

    jest.spyOn(br, 'getNumber').mockResolvedValueOnce(2);
    await br.decrement('k', 5);
    expect(spySet).toHaveBeenCalledWith('k', '0', 'number');
  });

  it('getMany maps keys to values', async () => {
    const entries = [
      { key: 'a', value: '1' },
      { key: 'b', value: '2' },
    ];
    const qb = createQueryBuilderMock({ getMany: jest.fn().mockResolvedValue(entries) });
    repo.createQueryBuilder.mockReturnValue(qb as any);

    const m = await br.getMany(['a', 'b']);
    expect(m).toEqual({ a: '1', b: '2' });
  });

  it('setMany calls set for each entry', async () => {
    const spy = jest.spyOn(br, 'set').mockResolvedValue({} as any);
    await br.setMany([
      { key: 'a', value: '1' },
      { key: 'b', value: '2' },
    ]);
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
