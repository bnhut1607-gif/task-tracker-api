import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema, loginSchema } from '../src/validators/auth.validator.js';
import {
  createTaskSchema,
  updateTaskSchema,
  listTaskQuerySchema,
} from '../src/validators/task.validator.js';

describe('registerSchema', () => {
  test('accepts valid data and lowercases the email', () => {
    const r = registerSchema.safeParse({ email: 'A@Test.com', password: '123456', name: 'An' });
    assert.equal(r.success, true);
    assert.equal(r.data.email, 'a@test.com');
  });
  test('rejects a password shorter than 6 characters', () => {
    const r = registerSchema.safeParse({ email: 'a@test.com', password: '123', name: 'An' });
    assert.equal(r.success, false);
  });
  test('rejects an invalid email format', () => {
    const r = registerSchema.safeParse({ email: 'khong-phai-email', password: '123456', name: 'An' });
    assert.equal(r.success, false);
  });
  test('rejects a missing name', () => {
    const r = registerSchema.safeParse({ email: 'a@test.com', password: '123456' });
    assert.equal(r.success, false);
  });
});

describe('loginSchema', () => {
  test('accepts an email and a password', () => {
    assert.equal(loginSchema.safeParse({ email: 'a@test.com', password: 'x' }).success, true);
  });
  test('rejects a missing password', () => {
    assert.equal(loginSchema.safeParse({ email: 'a@test.com' }).success, false);
  });
});

describe('createTaskSchema', () => {
  test('only title is required', () => {
    assert.equal(createTaskSchema.safeParse({ title: 'Learn Node' }).success, true);
  });
  test('rejects an empty or whitespace-only title', () => {
    assert.equal(createTaskSchema.safeParse({ title: '   ' }).success, false);
  });
  test('rejects a status that is not in the allowed list', () => {
    assert.equal(createTaskSchema.safeParse({ title: 'a', status: 'XYZ' }).success, false);
  });
  test('rejects an invalid priority', () => {
    assert.equal(createTaskSchema.safeParse({ title: 'a', priority: 'URGENT' }).success, false);
  });
  test('converts the dueDate string into a Date', () => {
    const r = createTaskSchema.safeParse({ title: 'a', dueDate: '2026-12-20' });
    assert.equal(r.success, true);
    assert.ok(r.data.dueDate instanceof Date);
  });
  test('strips unknown fields such as a userId sent by the client', () => {
    const r = createTaskSchema.safeParse({ title: 'a', userId: 'hacker-id' });
    assert.equal(r.success, true);
    assert.equal('userId' in r.data, false);
  });
});

describe('updateTaskSchema', () => {
  test('allows a partial update', () => {
    assert.equal(updateTaskSchema.safeParse({ status: 'DONE' }).success, true);
  });
  test('rejects an empty body', () => {
    assert.equal(updateTaskSchema.safeParse({}).success, false);
  });
});

describe('listTaskQuerySchema', () => {
  test('uses the defaults page=1 and limit=10', () => {
    const r = listTaskQuerySchema.safeParse({});
    assert.equal(r.data.page, 1);
    assert.equal(r.data.limit, 10);
  });
  test('converts query strings into numbers', () => {
    const r = listTaskQuerySchema.safeParse({ page: '2', limit: '5' });
    assert.equal(r.data.page, 2);
    assert.equal(r.data.limit, 5);
  });
  test('rejects a limit greater than 100', () => {
    assert.equal(listTaskQuerySchema.safeParse({ limit: '101' }).success, false);
  });
  test('rejects a non-numeric limit', () => {
    assert.equal(listTaskQuerySchema.safeParse({ limit: 'abc' }).success, false);
  });
  test('rejects a page smaller than 1', () => {
    assert.equal(listTaskQuerySchema.safeParse({ page: '0' }).success, false);
  });
});
