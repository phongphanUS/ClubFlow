import express from 'express';
import { database, required } from './database.js';

required('JWT_SECRET');
const pool = database();
await pool.query('SELECT 1');
const app = express();
app.disable('x-powered-by');
app.use('/api', (req, res) => res.status(404).json({
  code: 'not_found', message: 'The requested resource was not found.', fieldErrors: {}, details: {},
}));
const server = app.listen(Number(required('PORT')));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => pool.end()));
}
