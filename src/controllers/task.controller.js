import { Op } from 'sequelize';
import { Task } from '../models/index.js';

const notFound = (res) => res.status(404).json({ message: 'Không tìm thấy Task' });

export const createTask = async (req, res) => {
  const task = await Task.create({ ...req.body, userId: req.user.id });
  res.status(201).json(task);
};

export const listTasks = async (req, res) => {
  const { status, priority, search, page, limit } = req.validatedQuery;

  const where = { userId: req.user.id };
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (search) {
    const escaped = search.replace(/[\\%_]/g, '\\$&');
    where.title = { [Op.iLike]: `%${escaped}%` };
  }

  const { rows, count } = await Task.findAndCountAll({
    where,
    order: [['createdAt', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  });

  res.json({
    data: rows,
    pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
  });
};

export const updateTask = async (req, res) => {
  const task = await Task.findOne({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!task) return notFound(res);

  await task.update(req.body);
  res.json(task);
};

export const deleteTask = async (req, res) => {
  const task = await Task.findOne({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!task) return notFound(res);

  await task.destroy();
  res.json({ message: 'Task đã được xoá' });
};
