import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema, loginSchema } from '../src/validators/auth.validator.js';
import {
  createTaskSchema,
  updateTaskSchema,
  listTaskQuerySchema,
} from '../src/validators/task.validator.js';

describe('registerSchema', () => {
  test('chấp nhận dữ liệu hợp lệ và chuyển email về chữ thường', () => {
    const r = registerSchema.safeParse({ email: 'A@Test.com', password: '123456', name: 'An' });
    assert.equal(r.success, true);
    assert.equal(r.data.email, 'a@test.com');
  });
  test('từ chối mật khẩu ngắn hơn 6 ký tự', () => {
    const r = registerSchema.safeParse({ email: 'a@test.com', password: '123', name: 'An' });
    assert.equal(r.success, false);
  });
  test('từ chối email sai định dạng', () => {
    const r = registerSchema.safeParse({ email: 'khong-phai-email', password: '123456', name: 'An' });
    assert.equal(r.success, false);
  });
  test('từ chối khi thiếu name', () => {
    const r = registerSchema.safeParse({ email: 'a@test.com', password: '123456' });
    assert.equal(r.success, false);
  });
});

describe('loginSchema', () => {
  test('chấp nhận email và mật khẩu', () => {
    assert.equal(loginSchema.safeParse({ email: 'a@test.com', password: 'x' }).success, true);
  });
  test('từ chối khi thiếu mật khẩu', () => {
    assert.equal(loginSchema.safeParse({ email: 'a@test.com' }).success, false);
  });
});

describe('createTaskSchema', () => {
  test('chỉ cần title là đủ', () => {
    assert.equal(createTaskSchema.safeParse({ title: 'Học Node' }).success, true);
  });
  test('từ chối title rỗng hoặc chỉ có khoảng trắng', () => {
    assert.equal(createTaskSchema.safeParse({ title: '   ' }).success, false);
  });
  test('từ chối status không nằm trong danh sách', () => {
    assert.equal(createTaskSchema.safeParse({ title: 'a', status: 'XYZ' }).success, false);
  });
  test('từ chối priority không hợp lệ', () => {
    assert.equal(createTaskSchema.safeParse({ title: 'a', priority: 'URGENT' }).success, false);
  });
  test('chuyển chuỗi dueDate thành kiểu Date', () => {
    const r = createTaskSchema.safeParse({ title: 'a', dueDate: '2026-12-20' });
    assert.equal(r.success, true);
    assert.ok(r.data.dueDate instanceof Date);
  });
  test('loại bỏ trường lạ như userId gửi từ client', () => {
    const r = createTaskSchema.safeParse({ title: 'a', userId: 'hacker-id' });
    assert.equal(r.success, true);
    assert.equal('userId' in r.data, false);
  });
});

describe('updateTaskSchema', () => {
  test('cho phép cập nhật một phần', () => {
    assert.equal(updateTaskSchema.safeParse({ status: 'DONE' }).success, true);
  });
  test('từ chối body rỗng', () => {
    assert.equal(updateTaskSchema.safeParse({}).success, false);
  });
});

describe('listTaskQuerySchema', () => {
  test('dùng giá trị mặc định page=1, limit=10', () => {
    const r = listTaskQuerySchema.safeParse({});
    assert.equal(r.data.page, 1);
    assert.equal(r.data.limit, 10);
  });
  test('đổi chuỗi trong query thành số', () => {
    const r = listTaskQuerySchema.safeParse({ page: '2', limit: '5' });
    assert.equal(r.data.page, 2);
    assert.equal(r.data.limit, 5);
  });
  test('từ chối limit lớn hơn 100', () => {
    assert.equal(listTaskQuerySchema.safeParse({ limit: '101' }).success, false);
  });
  test('từ chối limit không phải số', () => {
    assert.equal(listTaskQuerySchema.safeParse({ limit: 'abc' }).success, false);
  });
  test('từ chối page nhỏ hơn 1', () => {
    assert.equal(listTaskQuerySchema.safeParse({ page: '0' }).success, false);
  });
});
