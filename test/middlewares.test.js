import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { auth } from '../src/middlewares/auth.js';
import { validate } from '../src/middlewares/validate.js';
import { validateId } from '../src/middlewares/validateId.js';
import { registerSchema } from '../src/validators/auth.validator.js';

// Fake req/res objects so middleware can be tested without running a server
const mockRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (data) => { res.body = data; return res; };
  return res;
};

before(() => {
  process.env.JWT_SECRET = 'test-secret';
});

describe('auth middleware', () => {
  test('returns 401 when the Authorization header is missing', () => {
    const res = mockRes();
    let called = false;
    auth({ headers: {} }, res, () => { called = true; });
    assert.equal(res.statusCode, 401);
    assert.equal(called, false);
  });
  test('returns 401 for an invalid token', () => {
    const res = mockRes();
    auth({ headers: { authorization: 'Bearer abc' } }, res, () => {});
    assert.equal(res.statusCode, 401);
  });
  test('returns 401 when the Bearer prefix is missing', () => {
    const token = jwt.sign({ id: 'u1' }, 'test-secret');
    const res = mockRes();
    auth({ headers: { authorization: `Token ${token}` } }, res, () => {});
    assert.equal(res.statusCode, 401);
  });
  test('returns 401 for a token signed with a different secret', () => {
    const token = jwt.sign({ id: 'u1' }, 'khoa-khac');
    const res = mockRes();
    auth({ headers: { authorization: `Bearer ${token}` } }, res, () => {});
    assert.equal(res.statusCode, 401);
  });
  test('sets req.user and calls next() for a valid token', () => {
    const token = jwt.sign({ id: 'user-123' }, 'test-secret');
    const req = { headers: { authorization: `Bearer ${token}` } };
    let called = false;
    auth(req, mockRes(), () => { called = true; });
    assert.equal(called, true);
    assert.deepEqual(req.user, { id: 'user-123' });
  });
});

describe('validate middleware', () => {
  test('returns 400 with an error list for invalid data', () => {
    const res = mockRes();
    let called = false;
    validate(registerSchema)({ body: { email: 'x', password: '1' } }, res, () => { called = true; });
    assert.equal(res.statusCode, 400);
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length > 0);
    assert.equal(called, false);
  });
  test('calls next() and writes the cleaned data to req.body', () => {
    const req = { body: { email: 'A@Test.com', password: '123456', name: 'An' } };
    let called = false;
    validate(registerSchema)(req, mockRes(), () => { called = true; });
    assert.equal(called, true);
    assert.equal(req.body.email, 'a@test.com');
  });
});

describe('validateId middleware', () => {
  test('returns 400 when the id is not a UUID', () => {
    const res = mockRes();
    validateId({ params: { id: 'abc' } }, res, () => {});
    assert.equal(res.statusCode, 400);
  });
  test('calls next() when the id is a valid UUID', () => {
    let called = false;
    validateId({ params: { id: '69361c87-f55e-43f2-879b-391541590a7c' } }, mockRes(), () => { called = true; });
    assert.equal(called, true);
  });
});
