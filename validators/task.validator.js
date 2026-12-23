import { param } from 'express-validator';

export const completeTaskValidator = [
  param('taskId').isMongoId().withMessage('Invalid task ID'),
];