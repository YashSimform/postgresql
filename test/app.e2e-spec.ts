import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Users (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/users (POST)', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send({ name: 'John Doe', email: 'john@example.com', password: 'password' })
      .expect(201);
  });

  it('/users (GET)', () => {
    return request(app.getHttpServer())
      .get('/users')
      .expect(200);
  });

  it('/users/:id (GET)', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Jane Doe', email: 'jane@example.com', password: 'password' });
    
    const userId = response.body.id;

    return request(app.getHttpServer())
      .get(`/users/${userId}`)
      .expect(200);
  });

  it('/users/:id (PATCH)', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Jake Doe', email: 'jake@example.com', password: 'password' });
    
    const userId = response.body.id;

    return request(app.getHttpServer())
      .patch(`/users/${userId}`)
      .send({ name: 'Jake Updated' })
      .expect(200);
  });

  it('/users/:id (DELETE)', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Jill Doe', email: 'jill@example.com', password: 'password' });
    
    const userId = response.body.id;

    return request(app.getHttpServer())
      .delete(`/users/${userId}`)
      .expect(204);
  });

  afterAll(async () => {
    await app.close();
  });
});