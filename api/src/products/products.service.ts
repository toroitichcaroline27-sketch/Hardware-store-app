import { Test } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service';
import { PrismaService } from '../prisma/prisma.service';

const mockPrisma = {
  product: {
    findMany: jest.fn(),
    count: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
  },
  category: { findUnique: jest.fn() },
  orderItem: { count: jest.fn() },
};

describe('ProductsService', () => {
  let service: ProductsService;

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();
    service = moduleRef.get(ProductsService);
  });

  it('caps the page size at 50 and calculates total pages', async () => {
    mockPrisma.product.findMany.mockResolvedValue([]);
    mockPrisma.product.count.mockResolvedValue(120);

    const result = await service.findAll({ limit: 500 });

    expect(result.meta.limit).toBe(50);
    expect(result.meta.totalPages).toBe(3);
  });

  it('searches by name or SKU, ignoring letter case', async () => {
    mockPrisma.product.findMany.mockResolvedValue([]);
    mockPrisma.product.count.mockResolvedValue(0);

    await service.findAll({ search: 'jembe' });

    const args = mockPrisma.product.findMany.mock.calls[0][0];
    expect(args.where.OR).toHaveLength(2);
    expect(args.where.OR[0].name.mode).toBe('insensitive');
  });

  it('low-stock report returns the lowest stock first', async () => {
    mockPrisma.product.findMany.mockResolvedValue([]);

    await service.findLowStock(5);

    expect(mockPrisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { stock: { lte: 5 } },
        orderBy: { stock: 'asc' },
      }),
    );
  });

  it('throws NotFoundException for an unknown product', async () => {
    mockPrisma.product.findUnique.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('refuses to create a product in a missing category', async () => {
    mockPrisma.category.findUnique.mockResolvedValue(null);
    await expect(
      service.create({
        name: 'Test',
        sku: 'T-1',
        price: 100,
        stock: 1,
        categoryId: 999,
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('reports a duplicate SKU as a conflict', async () => {
    mockPrisma.category.findUnique.mockResolvedValue({ id: 1 });
    mockPrisma.product.create.mockRejectedValue({ code: 'P2002' });
    await expect(
      service.create({
        name: 'Cement',
        sku: 'BLD-001',
        price: 800,
        stock: 1,
        categoryId: 1,
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('will not delete a product that appears in orders', async () => {
    mockPrisma.product.findUnique.mockResolvedValue({ id: 1 });
    mockPrisma.orderItem.count.mockResolvedValue(2);
    await expect(service.remove(1)).rejects.toThrow(ConflictException);
  });
});