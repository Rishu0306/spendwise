const request = require('supertest');

// The model is mocked so these tests check routing, validation and error
// handling without needing a running MongoDB instance.
jest.mock('../src/models/Expense', () => ({
  find: jest.fn(),
  create: jest.fn(),
  aggregate: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));
const Expense = require('../src/models/Expense');
const app = require('../src/app');

const VALID_ID = '64b7f0c2a1b2c3d4e5f60718';
const valid = { title: 'Lunch', amount: 250, category: 'Food', date: '2026-12-18' };

beforeEach(() => jest.clearAllMocks());

describe('health and unknown routes', () => {
  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
  test('unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });
});

describe('POST /api/expenses', () => {
  test('creates an expense with valid data', async () => {
    Expense.create.mockResolvedValue({ _id: VALID_ID, ...valid });
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(Expense.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Lunch', amount: 250 }));
  });
  test('accepts a numeric string amount', async () => {
    Expense.create.mockResolvedValue({});
    const res = await request(app).post('/api/expenses').send({ ...valid, amount: '99.5' });
    expect(res.status).toBe(201);
    expect(Expense.create.mock.calls[0][0].amount).toBe(99.5);
  });
  test('rejects empty title, bad amount and bad category', async () => {
    const res = await request(app).post('/api/expenses').send({ title: ' ', amount: -5, category: 'Cars' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.errors)).toEqual(expect.arrayContaining(['title', 'amount', 'category']));
    expect(Expense.create).not.toHaveBeenCalled();
  });
  test('rejects an invalid date', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, date: 'not-a-date' });
    expect(res.status).toBe(400);
    expect(res.body.errors.date).toBeDefined();
  });
  test('rejects malformed JSON', async () => {
    const res = await request(app).post('/api/expenses').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
  test('returns 500 with a safe message when the database fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    Expense.create.mockRejectedValue(new Error('db down'));
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(500);
    expect(res.body.message).not.toMatch(/db down/);
  });
});

describe('GET /api/expenses', () => {
  test('lists expenses and applies category and search filters', async () => {
    const sort = jest.fn().mockResolvedValue([{ title: 'Lunch' }]);
    Expense.find.mockReturnValue({ sort });
    const res = await request(app).get('/api/expenses?category=Food&search=lun');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    const filter = Expense.find.mock.calls[0][0];
    expect(filter.category).toBe('Food');
    expect(filter.title.$regex).toBe('lun');
  });
  test('escapes regex characters in search', async () => {
    Expense.find.mockReturnValue({ sort: jest.fn().mockResolvedValue([]) });
    await request(app).get('/api/expenses?search=a.*b');
    expect(Expense.find.mock.calls[0][0].title.$regex).toBe('a\\.\\*b');
  });
  test('rejects an invalid date filter', async () => {
    const res = await request(app).get('/api/expenses?from=garbage');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses/summary', () => {
  test('returns totals by category', async () => {
    Expense.aggregate.mockResolvedValue([
      { _id: 'Food', total: 300, count: 2 },
      { _id: 'Bills', total: 200, count: 1 },
    ]);
    const res = await request(app).get('/api/expenses/summary');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      total: 500,
      count: 3,
      byCategory: [
        { category: 'Food', total: 300, count: 2 },
        { category: 'Bills', total: 200, count: 1 },
      ],
    });
  });
});

describe('PUT and DELETE /api/expenses/:id', () => {
  test('rejects an invalid id', async () => {
    const res = await request(app).delete('/api/expenses/123');
    expect(res.status).toBe(400);
  });
  test('update returns 404 when missing', async () => {
    Expense.findByIdAndUpdate.mockResolvedValue(null);
    const res = await request(app).put(`/api/expenses/${VALID_ID}`).send(valid);
    expect(res.status).toBe(404);
  });
  test('update returns the updated expense', async () => {
    Expense.findByIdAndUpdate.mockResolvedValue({ _id: VALID_ID, ...valid, amount: 300 });
    const res = await request(app).put(`/api/expenses/${VALID_ID}`).send({ ...valid, amount: 300 });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(300);
  });
  test('update validates the body', async () => {
    const res = await request(app).put(`/api/expenses/${VALID_ID}`).send({ title: '', amount: 0 });
    expect(res.status).toBe(400);
  });
  test('delete returns 404 when missing', async () => {
    Expense.findByIdAndDelete.mockResolvedValue(null);
    const res = await request(app).delete(`/api/expenses/${VALID_ID}`);
    expect(res.status).toBe(404);
  });
  test('delete succeeds', async () => {
    Expense.findByIdAndDelete.mockResolvedValue({ _id: VALID_ID });
    const res = await request(app).delete(`/api/expenses/${VALID_ID}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(VALID_ID);
  });
});
