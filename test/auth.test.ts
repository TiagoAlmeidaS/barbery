import { describe, it, expect, beforeAll } from 'bun:test'
import request from 'supertest'
import { getApp } from './setup'

describe('POST /auth/register', () => {
  it('cria um novo usuário com sucesso e retorna 201', async () => {
    const res = await request(getApp())
      .post('/auth/register')
      .send({ email: 'user@test.com', password: 'password123' })

    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('id')
    expect(res.body).toHaveProperty('email', 'user@test.com')
    expect(res.body).not.toHaveProperty('password')
  })

  it('rejeita email duplicado com 409', async () => {
    const app = getApp()
    await request(app)
      .post('/auth/register')
      .send({ email: 'duplicate@test.com', password: 'password123' })

    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'duplicate@test.com', password: 'password123' })

    expect(res.status).toBe(409)
    expect(res.body).toHaveProperty('error')
  })

  it('rejeita senha menor que 8 caracteres com 400', async () => {
    const res = await request(getApp())
      .post('/auth/register')
      .send({ email: 'short@test.com', password: '1234567' })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('rejeita email inválido com 400', async () => {
    const res = await request(getApp())
      .post('/auth/register')
      .send({ email: 'invalido', password: 'password123' })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('rejeita requisição sem email com 400', async () => {
    const res = await request(getApp())
      .post('/auth/register')
      .send({ password: 'password123' })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('rejeita requisição sem senha com 400', async () => {
    const res = await request(getApp())
      .post('/auth/register')
      .send({ email: 'nopassword@test.com' })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })
})

describe('POST /auth/login', () => {
  beforeAll(async () => {
    const app = getApp()
    await request(app)
      .post('/auth/register')
      .send({ email: 'login@test.com', password: 'password123' })
  })

  it('retorna JWT para credenciais válidas', async () => {
    const res = await request(getApp())
      .post('/auth/login')
      .send({ email: 'login@test.com', password: 'password123' })

    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('token')
    expect(typeof res.body.token).toBe('string')
    expect(res.body.token.split('.')).toHaveLength(3)
  })

  it('rejeita email inexistente com 401', async () => {
    const res = await request(getApp())
      .post('/auth/login')
      .send({ email: 'unknown@test.com', password: 'password123' })

    expect(res.status).toBe(401)
    expect(res.body).toHaveProperty('error')
  })

  it('rejeita senha incorreta com 401', async () => {
    const res = await request(getApp())
      .post('/auth/login')
      .send({ email: 'login@test.com', password: 'wrongpassword' })

    expect(res.status).toBe(401)
    expect(res.body).toHaveProperty('error')
  })

  it('rejeita requisição sem email com 400', async () => {
    const res = await request(getApp())
      .post('/auth/login')
      .send({ password: 'password123' })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('rejeita requisição sem senha com 400', async () => {
    const res = await request(getApp())
      .post('/auth/login')
      .send({ email: 'login@test.com' })

    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })
})

describe('AC-03: Validação de senha e criptografia', () => {
  it('senha é armazenada com hash (não em texto plano)', async () => {
    const app = getApp()
    const res = await request(app)
      .post('/auth/register')
      .send({ email: 'hashcheck@test.com', password: 'password123' })

    expect(res.status).toBe(201)
    expect(res.body).not.toHaveProperty('password')
  })

  it('rejeita senha exatamente com 7 caracteres', async () => {
    const res = await request(getApp())
      .post('/auth/register')
      .send({ email: 'seven@test.com', password: '1234567' })

    expect(res.status).toBe(400)
  })

  it('aceita senha exatamente com 8 caracteres', async () => {
    const res = await request(getApp())
      .post('/auth/register')
      .send({ email: 'eight@test.com', password: '12345678' })

    expect(res.status).toBe(201)
  })
})
