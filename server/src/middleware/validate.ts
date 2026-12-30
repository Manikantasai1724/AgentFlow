import type { RequestHandler } from 'express';
import { validationResult } from 'express-validator';

// Handler middleware to collect and return request validation errors
const validate: RequestHandler = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({
        field: err.type === 'field' ? err.path : undefined,
        message: err.msg,
      })),
    });
  }
  next();
};

export default validate;
