import express from 'express';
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
app.use(handleError);
const server = app.listen(Number(required('PORT')));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => server.close(() => pool.end()));
}
