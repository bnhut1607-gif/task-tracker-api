import { Router } from 'express';
import { auth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { validateId } from '../middlewares/validateId.js';
import {
  createTaskSchema,
  updateTaskSchema,
  listTaskQuerySchema,
} from '../validators/task.validator.js';
import {
  createTask,
  listTasks,
  updateTask,
  deleteTask,
} from '../controllers/task.controller.js';

const router = Router();

router.use(auth); 

router.post('/', validate(createTaskSchema), createTask);
router.get('/', validate(listTaskQuerySchema, 'query'), listTasks);
router.put('/:id', validateId, validate(updateTaskSchema), updateTask);
router.delete('/:id', validateId, deleteTask);

export default router;
