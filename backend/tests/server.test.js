const request = require('supertest');
const { sequelize } = require('../src/models');

let app;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  app = require('../src/server');
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('AC-02: Database connection', () => {
  it('should connect to database and sync models', async () => {
    await expect(sequelize.authenticate()).resolves.not.toThrow();
  });

  it('should have all models defined after sync', () => {
    expect(sequelize.models.Client).toBeDefined();
    expect(sequelize.models.Service).toBeDefined();
    expect(sequelize.models.Appointment).toBeDefined();
    expect(sequelize.models.Payment).toBeDefined();
  });
});

describe('AC-01: API endpoints', () => {
  it('GET /api/health should return ok status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.timestamp).toBeDefined();
  });

  it('GET /api/clients should return an array', async () => {
    const res = await request(app).get('/api/clients');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/appointments should return an array', async () => {
    const res = await request(app).get('/api/appointments');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/services should return an array', async () => {
    const res = await request(app).get('/api/services');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('GET /api/payments should return an array', async () => {
    const res = await request(app).get('/api/payments');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('POST /api/clients should create a new client', async () => {
    const res = await request(app)
      .post('/api/clients')
      .send({ name: 'João Silva', email: 'joao@email.com', phone: '11999999999' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('João Silva');
    expect(res.body.id).toBeDefined();
  });

  it('POST /api/services should create a new service', async () => {
    const res = await request(app)
      .post('/api/services')
      .send({ name: 'Corte Degradê', description: 'Corte com máquina e tesoura', price: 45.00, durationMinutes: 30 });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Corte Degradê');
    expect(res.body.id).toBeDefined();
  });

  it('POST /api/appointments should create a new appointment', async () => {
    const clientRes = await request(app)
      .post('/api/clients')
      .send({ name: 'Maria', email: 'maria@email.com', phone: '11988888888' });
    const serviceRes = await request(app)
      .post('/api/services')
      .send({ name: 'Barba', price: 25.00, durationMinutes: 20 });

    const res = await request(app)
      .post('/api/appointments')
      .send({ dateTime: new Date().toISOString(), clientId: clientRes.body.id, serviceId: serviceRes.body.id });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
  });

  it('POST /api/payments should create a new payment', async () => {
    const clientRes = await request(app)
      .post('/api/clients')
      .send({ name: 'Carlos', email: 'carlos@email.com', phone: '11977777777' });
    const serviceRes = await request(app)
      .post('/api/services')
      .send({ name: 'Hidratação', price: 60.00, durationMinutes: 40 });
    const appointmentRes = await request(app)
      .post('/api/appointments')
      .send({ dateTime: new Date().toISOString(), clientId: clientRes.body.id, serviceId: serviceRes.body.id });

    const res = await request(app)
      .post('/api/payments')
      .send({ amount: 60.00, method: 'pix', appointmentId: appointmentRes.body.id, clientId: clientRes.body.id });
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
  });

  it('should return 404 for non-existent resource', async () => {
    const res = await request(app).get('/api/clients/99999');
    expect(res.status).toBe(404);
  });
});

describe('AC-03: Server startup', () => {
  it('should have a listening server', () => {
    expect(app).toBeDefined();
    expect(typeof app).toBe('function');
  });
});
