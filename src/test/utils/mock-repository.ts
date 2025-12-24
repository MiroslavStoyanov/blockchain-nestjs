export type MockQueryBuilderReturn = Partial<{
  getRawOne: jest.Mock<any, any>;
  getCount: jest.Mock<any, any>;
  getMany: jest.Mock<any, any>;
  getManyAndCount: jest.Mock<any, any>;
  execute: jest.Mock<any, any>;
  affected: number;
}>;

export const createQueryBuilderMock = (overrides: MockQueryBuilderReturn = {}) => {
  const mock: any = {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    whereInIds: jest.fn().mockReturnThis(),
    getRawOne: overrides.getRawOne || jest.fn(),
    getCount: overrides.getCount || jest.fn(),
    getMany: overrides.getMany || jest.fn(),
    getManyAndCount: overrides.getManyAndCount || jest.fn(),
    execute:
      overrides.execute || jest.fn().mockResolvedValue({ affected: overrides.affected || 0 }),
    getRawMany: jest.fn().mockResolvedValue([]),
  };

  return mock;
};

export const createMockRepository = () => ({
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
  findAndCount: jest.fn(),
  count: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  increment: jest.fn(),
  clear: jest.fn(),
  createQueryBuilder: jest.fn(),
});
