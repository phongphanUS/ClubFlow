import express from 'express';
import { ApiError, Fields, invalid, isId } from '../../shared/validation.mjs';
import { authenticate, allowRoles } from './auth.js';
import { campaignClock, jsonBody, mutate, noBody, validateRequest } from './campaigns.js';
import { positionsFor } from './application-upload.js';

function notFound() {
  throw new ApiError(404, 'not_found', 'The requested resource was not found.');
}

function conflict(code, message) {
  throw new ApiError(409, code, message);
}

function resourceId(key) {
  return (req, res, next) => {
    if (!isId(req.params[key])) invalid({ [key]: 'Enter a valid resource ID.' });
    next();
  };
}

function positionName(campaign, row) {
  return positionsFor(campaign).find(position => position.id === row.position_id).name;
}

async function updateApplication(db, id, patch) {
  await db.query('UPDATE applications SET details = details || $2::jsonb WHERE id = $1', [id, patch]);
}

export function interviewResultsRouter(pool, secret) {
  const router = express.Router({ caseSensitive: true });
  const auth = authenticate(pool, secret);
  const interviewer = allowRoles('interviewer');
  const executive = allowRoles('executive');
  const applicant = allowRoles('applicant');

  router.get('/me/interviews', auth, interviewer, validateRequest, noBody, async (req, res) => {
    const { rows } = await pool.query(
      "SELECT a.*, c.details AS campaign, c.details->'confirmedInterviews'->a.id AS appointment " +
      "FROM applications a JOIN campaigns c ON c.id = a.campaign_id WHERE c.details->>'locked' = 'true' " +
      "AND c.details->'confirmedInterviews'->a.id->>'interviewerId' = $1", [req.user.id]);
    const items = rows.map(row => {
      const { id, startsAt, endsAt, roomId, roomName } = row.appointment;
      return { id, applicationId: row.id, applicantName: row.details.student.name,
        positionName: positionName(row.campaign, row), startsAt, endsAt, roomId, roomName,
        cvPath: '/api/applications/' + row.id + '/cv', assessment: row.details.assessment ?? null };
    });
    items.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt) || (a.id < b.id ? -1 : Number(a.id > b.id)));
    res.json({ items });
  });

  router.post('/interviews/:interviewId/assessment', auth, interviewer, resourceId('interviewId'), validateRequest, jsonBody, async (req, res) => {
    const interviewId = req.params.interviewId;
    const assessment = await mutate(pool, async (db, row) => {
      if (!row?.details.locked) notFound();
      const { rows: [application] } = await db.query(
        "SELECT * FROM applications WHERE campaign_id = $1 AND $2::jsonb->id->>'id' = $3 " +
        "AND $2::jsonb->id->>'interviewerId' = $4",
        [row.details.id, row.details.confirmedInterviews ?? {}, interviewId, req.user.id]);
      if (!application) notFound();
      const fields = new Fields();
      const input = fields.object(req.body, ['rating', 'feedback']);
      const rating = fields.integer(input.rating, 'rating', 1, 5);
      const feedback = fields.text(input.feedback, 'feedback', 2000, { min: 1 });
      fields.check();
      if (application.details.assessment) conflict('assessment_exists', 'An assessment already exists for this interview.');
      const result = { interviewId, interviewerId: req.user.id, rating, feedback, submittedAt: campaignClock().now };
      await updateApplication(db, application.id, { assessment: result });
      return result;
    });
    res.status(201).json({ assessment });
  });

  function resultHandler(publish) {
    return async (req, res) => {
      const id = req.params.applicationId;
      const result = await mutate(pool, async (db, row) => {
        if (!row) notFound();
        const { rows: [application] } = await db.query(
          'SELECT * FROM applications WHERE id = $1 AND campaign_id = $2', [id, row.details.id]);
        if (!application) notFound();
        const previous = application.details.result;
        if (publish) {
          if (!previous) conflict('result_not_recorded', 'Record a result before publishing it.');
          if (previous.publishedAt) return previous;
          const publishedAt = campaignClock().now;
          const outcome = { ...previous, publishedAt };
          const notification = {
            id: 'N-' + id, applicationId: id, type: 'result_published',
            message: 'Your result for ' + positionName(row.details, application) + ' is available.',
            createdAt: publishedAt,
          };
          await updateApplication(db, id, { result: outcome, notification });
          return outcome;
        }
        const fields = new Fields();
        const input = fields.object(req.body, ['decision']);
        const decision = fields.choice(input.decision, 'decision', ['pass', 'fail']);
        fields.check();
        if (previous?.publishedAt) conflict('result_already_published', 'The published result is read-only.');
        const appointment = row.details.locked && row.details.confirmedInterviews?.[id];
        if (!appointment || application.details.assessment?.interviewId !== appointment.id) {
          conflict('assessment_required', 'An assessment is required before recording a result.');
        }
        const draft = { applicationId: id, decision, publishedAt: null };
        await updateApplication(db, id, { result: draft });
        return draft;
      });
      res.json({ result });
    };
  }

  router.put('/applications/:applicationId/result', auth, executive, resourceId('applicationId'), validateRequest, jsonBody, resultHandler(false));
  router.post('/applications/:applicationId/result/publish', auth, executive, resourceId('applicationId'), validateRequest, noBody, resultHandler(true));

  router.get('/me/notifications', auth, applicant, validateRequest, noBody, async (req, res) => {
    const { rows } = await pool.query(
      "SELECT details->'notification' AS notification FROM applications WHERE owner_id = $1 " +
      "AND details ? 'notification' ORDER BY (details->'notification'->>'createdAt')::timestamptz DESC, " +
      "(details->'notification'->>'id') COLLATE \"C\"", [req.user.id]);
    res.json({ items: rows.map(row => row.notification) });
  });

  router.use((error, req, res, next) => {
    if (!(error instanceof URIError) || error.status !== 400) return next(error);
    const isAssessment = req.path.startsWith('/interviews/');
    const authorize = isAssessment ? interviewer : executive;
    const key = isAssessment ? 'interviewId' : 'applicationId';
    return auth(req, res, () => authorize(req, res, () => next(new ApiError(
      400, 'validation_failed', 'Check the highlighted fields.', { [key]: 'Enter a valid resource ID.' },
    ))));
  });
  return router;
}
