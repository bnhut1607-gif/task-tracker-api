import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { auth } from '../src/middlewares/auth.js';
import { validate } from '../src/middlewares/validate.js';
import { validateId } from '../src/middlewares/validateId.js';
import { registerSchema } from '../src/validators/auth.validator.js';

// Tạo req/res giả để kiểm tra middleware mà không cần chạy server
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
  test('401 khi không có header Authorization', () => {
    const res = mockRes();
    let called = false;
    auth({ headers: {} }, res, () => { called = true; });
    assert.equal(res.statusCode, 401);
    assert.equal(called, false);
  });
  test('401 khi token sai', () => {
    const res = mockRes();
    auth({ headers: { authorization: 'Bearer abc' } }, res, () => {});
    assert.equal(res.statusCode, 401);
  });
  test('401 khi không dùng tiền tố Bearer', () => {
    const token = jwt.sign({ id: 'u1' }, 'test-secret');
    const res = mockRes();
    auth({ headers: { authorization: `Token ${token}` } }, res, () => {});
    assert.equal(res.statusCode, 401);
  });
  test('401 khi token ký bằng khóa khác', () => {
    const token = jwt.sign({ id: 'u1' }, 'khoa-khac');
    const res = mockRes();
    auth({ headers: { authorization: `Bearer ${token}` } }, res, () => {});
    assert.equal(res.statusCode, 401);
  });
  test('gán req.user và gọi next() khi token hợp lệ', () => {
    const token = jwt.sign({ id: 'user-123' }, 'test-secret');
    const req = { headers: { authorization: `Bearer ${token}` } };
    let called = false;
    auth(req, mockRes(), () => { called = true; });
    assert.equal(called, true);
    assert.deepEqual(req.user, { id: 'user-123' });
  });
});

describe('validate middleware', () => {
  test('400 kèm danh sách lỗi khi dữ liệu sai', () => {
    const res = mockRes();
    let called = false;
    validate(registerSchema)({ body: { email: 'x', password: '1' } }, res, () => { called = true; });
    assert.equal(res.statusCode, 400);
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length > 0);
    assert.equal(called, false);
  });
  test('gọi next() và ghi dữ liệu đã làm sạch vào req.body', () => {
    const req = { body: { email: 'A@Test.com', password: '123456', name: 'An' } };
    let called = false;
    validate(registerSchema)(req, mockRes(), () => { called = true; });
    assert.equal(called, true);
    assert.equal(req.body.email, 'a@test.com');
  });
});

describe('validateId middleware', () => {
  test('400 khi id không phải UUID', () => {
    const res = mockRes();
    validateId({ params: { id: 'abc' } }, res, () => {});
    assert.equal(res.statusCode, 400);
  });
  test('gọi next() khi id là UUID hợp lệ', () => {
    let called = false;
    validateId({ params: { id: '69361c87-f55e-43f2-879b-391541590a7c' } }, mockRes(), () => { called = true; });
    assert.equal(called, true);
  });
});
