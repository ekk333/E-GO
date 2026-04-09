import rateLimit from 'express-rate-limit';
import config from '../config';

export const rateLimiter = rateLimit({
  windowMs: config.security.rateLimitWindowMs,
  max: config.security.rateLimitMaxRequests,
  message: {
    code: 429,
    message: 'Too many requests, please try again later',
    data: null
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      code: 429,
      message: 'Too many requests, please try again later',
      data: null
    });
  }
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    code: 429,
    message: 'Too many authentication attempts, please try again later',
    data: null
  },
  standardHeaders: true,
  legacyHeaders: false
});