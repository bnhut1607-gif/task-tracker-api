import { z } from 'zod';

const uuid = z.string().uuid();

export const validateId = (req, res, next) => {
  if (!uuid.safeParse(req.params.id).success) {
    return res.status(400).json({ message: 'task id không hợp lệ' });
  }
  next();
};
