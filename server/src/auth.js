import express from 'express';
import jwt from 'jsonwebtoken';
import { scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { ApiError, Fields, isEmail } from '../../shared/validation.mjs';

const derive = promisify(scrypt);
const algorithm = 'HS256';
function refuse(res, status, code, message) {
  return res.status(status).json({code, message, fieldErrors: {}, details: {}});
}
function unauthorized(res) {
  return refuse(res, 401, 'authentication_required', 'Sign in to continue.');
}

export function authenticate(pool, secret) {
  return async (req, res, next) => {
    const match = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') ?? '');
    if (!match) return unauthorized(res);
    let claims;
    try {
      claims = jwt.verify(match[1], secret, {algorithms: [algorithm], maxAge: '24h'});
    } catch {
      return unauthorized(res);
    }
    if (typeof claims.sub !== 'string' || !Number.isFinite(claims.exp)) return unauthorized(res);
    const {rows} = await pool.query('SELECT id, name, email, role FROM accounts WHERE id = $1', [claims.sub]);
    if (!rows[0] || rows[0].role !== claims.role) return unauthorized(res);
    req.user = rows[0];
    next();
  };
}

export function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) return unauthorized(res);
    if (!roles.includes(req.user.role)) return refuse(res, 403, 'forbidden', 'This role cannot perform this action.');
    next();
  };
}

export function authRouter(pool, secret) {
  const router = express.Router();
  function validateQuery(req) {
    const keys = Object.keys(req.query);
    if (keys.length) {
      throw new ApiError(400, 'validation_failed', 'Check the highlighted fields.',
        Object.fromEntries(keys.map(key => [key, 'Unexpected query parameter.'])));
    }
  }
  router.post('/login', express.json(), async (req, res) => {
    validateQuery(req);
    const fields = new Fields();
    const input = fields.object(req.body, ['email', 'password']);
    const email = fields.text(input.email, 'email', 254, {min: 1}).toLowerCase();
    if (!isEmail(email) && !/^\d$/.test(email)) fields.add('email', 'Enter an email address or a one-digit demo ID.');
    const password = fields.text(input.password, 'password', 128, {min: 1, trim: false});
    fields.check();

    const {rows} = await pool.query(
      'SELECT a.id, a.name, a.email, a.role, c.password_hash FROM credentials c JOIN accounts a ON a.id = c.account_id WHERE c.identifier = $1',
      [email]);
    const [salt, hash] = rows[0]?.password_hash.split(':') ?? ['unknown-account', ''];
    const actual = await derive(password, salt, 64);
    const expected = Buffer.from(hash, 'hex');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      return refuse(res, 401, 'invalid_credentials', 'Email or password is incorrect.');
    }
    const {id, name, email: address, role} = rows[0];
    const token = jwt.sign({role}, secret, {subject: id, algorithm, expiresIn: '24h'});
    res.json({token, user: {id, name, email: address, role}});
  });
  router.get('/me', authenticate(pool, secret), (req, res) => {
    validateQuery(req);
    res.json({user: req.user});
  });
  return router;
}

export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ApiError) return res.status(error.status).json(error.body);
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    return res.status(400).json({code: 'validation_failed', message: 'Check the highlighted fields.',
      fieldErrors: {body: 'Enter a valid JSON body.'}, details: {}});
  }
  return refuse(res, 500, 'internal_error', 'Something went wrong. Try again.');
}
