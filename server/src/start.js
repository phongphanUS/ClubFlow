import express from 'express';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { database, required } from './database.js';

import { authRouter, handleError } from './auth.js';
import { campaignRouter } from './campaigns.js';
import { applicationRouter } from './applications.js';
import { schedulingRouter } from './scheduling.js';
import { interviewSetupRouter } from './interview-setup.js';
import { interviewResultsRouter } from './interview-results.js';

const secret = required('JWT_SECRET');
const pool = database();
await pool.query('SELECT 1');
const app = express();
app.disable('x-powered-by');
app.use('/api/auth', authRouter(pool, secret));
app.use('/api/campaigns', campaignRouter(pool, secret));
app.use('/api/campaigns', interviewSetupRouter(pool, secret));
app.use('/api/campaigns', schedulingRouter(pool, secret));
app.use('/api', applicationRouter(pool, secret));
app.use('/api', interviewResultsRouter(pool, secret));
app.use('/api', (req, res) => res.status(404).json({
  code: 'not_found', message: 'The requested resource was not found.', fieldErrors: {}, details: {},
}));

const frontend = new URL('../../client/dist/', import.meta.url);
app.use(express.static(fileURLToPath(frontend)));
app.get('/{*route}', (req, res, next) => {
  if (!req.accepts('html') || extname(req.path) || req.path.startsWith('/assets/')) return next();
  res.sendFile(fileURLToPath(new URL('index.html', frontend)), error => {
    if (error) next(error.code === 'ENOENT' ? undefined : error);
  });
});
app.use(handleError);
const server = app.listen(Number(required('PORT')));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => pool.end()));
}
