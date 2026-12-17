import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(6, 'Password phải có ít nhất 6 kí tự'),
  name: z.string().min(1, 'Bắt buộc phải có Name'),
});

export const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1, 'Bắt buộc phải có Password'),
});
