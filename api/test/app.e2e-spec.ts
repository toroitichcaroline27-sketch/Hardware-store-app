import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Hardware API (e2e)', () => {
  let app: INestApplication;
  let customerToken: string;
  let adminToken: string;

  const login = async (email: string, password: string) => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password });
    return res.body.access_token ?? res.body.token;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    customerToken = await login('customer@hardwarestore.com', 'Customer123!');
    adminToken = await login('admin@hardwarestore.com', 'Admin123!');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('public catalog', () => {
    it('lists products with pagination (200)', async () => {
      const res = await request(app.getHttpServer())
        .get('/products?limit=5')
        .expect(200);
      expect(res.body.data).toHaveLength(5);
      expect(res.body.meta.total).toBeGreaterThanOrEqual(23);
    });

    it('filters by category', async () => {
      const res = await request(app.getHttpServer())
        .get('/products?category=hand-tools')
        .expect(200);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('returns 404 for an unknown product', () =>
      request(app.getHttpServer()).get('/products/999999').expect(404));
  });

  describe('access control', () => {
    it('rejects the low-stock report without a token (401)', () =>
      request(app.getHttpServer()).get('/products/low-stock').expect(401));

    it('stops a customer from viewing the low-stock report (403)', () =>
      request(app.getHttpServer())
        .get('/products/low-stock')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403));

    it('lets an admin view the low-stock report (200)', () =>
      request(app.getHttpServer())
        .get('/products/low-stock')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200));

    it('stops a customer from creating a product (403)', () =>
      request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${customerToken}`)
        .send({ name: 'X', sku: 'X-1', price: 1, stock: 1, categoryId: 1 })
        .expect(403));
  });

  describe('validation and conflicts', () => {
    it('rejects an invalid product body (400)', () =>
      request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: '' })
        .expect(400));

    it('rejects a duplicate SKU (409)', () =>
      request(app.getHttpServer())
        .post('/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Duplicate cement',
          sku: 'BLD-001',
          price: 800,
          stock: 1,
          categoryId: 1,
        })
        .expect(409));
  });
});