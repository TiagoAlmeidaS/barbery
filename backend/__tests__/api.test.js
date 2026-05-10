const request = require('supertest');
const app = require('../src/index');

describe('API REST Architecture', () => {
  describe('CA-02: JSON formatting via middleware', () => {
    it('GET /api/health returns JSON with status ok', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toMatch(/json/);
      expect(res.body).toHaveProperty('status', 'ok');
    });
  });

  describe('CA-01: RESTful route structure', () => {
    const placeholderRoutes = [
      { method: 'get', path: '/api/clients', desc: 'list clients' },
      { method: 'post', path: '/api/clients', desc: 'create client' },
      { method: 'get', path: '/api/clients/1', desc: 'get client by id' },
      { method: 'put', path: '/api/clients/1', desc: 'update client' },
      { method: 'delete', path: '/api/clients/1', desc: 'delete client' },
      { method: 'get', path: '/api/appointments', desc: 'list appointments' },
      { method: 'post', path: '/api/appointments', desc: 'create appointment' },
      { method: 'get', path: '/api/appointments/1', desc: 'get appointment by id' },
      { method: 'put', path: '/api/appointments/1', desc: 'update appointment' },
      { method: 'delete', path: '/api/appointments/1', desc: 'delete appointment' },
      { method: 'get', path: '/api/services', desc: 'list services' },
      { method: 'get', path: '/api/payments', desc: 'list payments' },
    ];

    placeholderRoutes.forEach(({ method, path }) => {
      it(`${method.toUpperCase()} ${path} returns JSON`, async () => {
        const res = await request(app)[method](path);
        expect(res.headers['content-type']).toMatch(/json/);
        expect(typeof res.body).toBe('object');
      });
    });
  });

  describe('CA-03: Swagger/OpenAPI documentation', () => {
    it('GET /api-docs/ serves Swagger UI', async () => {
      const res = await request(app).get('/api-docs/');
      expect(res.status).toBe(200);
      expect(res.text).toContain('swagger-ui');
    });

    it('GET /api-docs.json serves OpenAPI spec', async () => {
      const res = await request(app).get('/api-docs.json');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('openapi');
      expect(res.body).toHaveProperty('info');
    });
  });

  describe('Middleware: JSON body parsing', () => {
    it('POST with JSON body is parsed correctly', async () => {
      const res = await request(app)
        .post('/api/clients')
        .send({ name: 'Test Client' })
        .set('Content-Type', 'application/json');
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('data');
    });
  });
});
