// index.test.js
const request = require('supertest');
const crypto = require('crypto');
const { app, toggleBatSignal, getBatSignalStatus, VALID_HASH } = require('../index');


// SECTION 1 — CRYPTO HASH TESTS

describe('🔐 Crypto Hash Validation', () => {
  test("Hash of 'JimGordan' matches VALID_HASH", () => {
    const computed = crypto.createHash('sha256').update('JimGordan', 'utf8').digest('hex');
    expect(computed).toBe(VALID_HASH);
  });

  test("Different input should not match VALID_HASH", () => {
    const computed = crypto.createHash('sha256').update('WrongName', 'utf8').digest('hex');
    expect(computed).not.toBe(VALID_HASH);
  });
});


// SECTION 2 — BAT-SIGNAL FUNCTIONALITY TESTS

describe('💡 Bat-signal Toggle and API Tests', () => {
  beforeEach(() => {
    toggleBatSignal('OFF'); 
  });

  test("toggleBatSignal('ON') should set status to true", () => {
    const result = toggleBatSignal('ON');
    expect(result.success).toBe(true);
    expect(getBatSignalStatus()).toBe(true);
  });

  test("toggleBatSignal('OFF') should set status to false", () => {
    toggleBatSignal('ON');
    const result = toggleBatSignal('OFF');
    expect(result.success).toBe(true);
    expect(getBatSignalStatus()).toBe(false);
  });

  test("toggleBatSignal('BAD') returns error", () => {
    const result = toggleBatSignal('BAD');
    expect(result.success).toBe(false);
    expect(result.message).toMatch(/Invalid action/);
  });

  test("POST /batsignal with correct key and ON action works", async () => {
    const res = await request(app)
      .post('/batsignal')
      .send({ action: 'ON', key: 'JimGordan' })
      .set('Content-Type', 'application/json');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(getBatSignalStatus()).toBe(true);
  });

  test("POST /batsignal with correct key and OFF action works", async () => {
    toggleBatSignal('ON');
    const res = await request(app)
      .post('/batsignal')
      .send({ action: 'OFF', key: 'JimGordan' })
      .set('Content-Type', 'application/json');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(getBatSignalStatus()).toBe(false);
  });

  test("POST /batsignal with bad key returns 403", async () => {
    const res = await request(app)
      .post('/batsignal')
      .send({ action: 'ON', key: 'WrongKey' })
      .set('Content-Type', 'application/json');

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test("GET /batsignal reflects the current status", async () => {
    toggleBatSignal('ON');
    const res = await request(app).get('/batsignal');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ON');
  });

  test("GET /batsignal shows OFF initially", async () => {
    toggleBatSignal('OFF');
    const res = await request(app).get('/batsignal');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OFF');
  });
});
