import { applicationRecord } from './applications.mjs';
import { Fields, conflict, json, notFound } from './http.mjs';
import { confirmedAssignment, interviewView } from './scheduling.mjs';
import { compareId, positionsFor } from './state.mjs';

export function listInterviews({ state, user }) {
  const items = [];
  for (const application of state.applications) {
    const assignment = confirmedAssignment(state, application.id);
    if (assignment?.interviewerId !== user.id) continue;
    items.push({
      ...interviewView(assignment),
      applicationId: application.id,
      applicantName: application.student.name,
      positionName: positionsFor(state.campaign).find(({ id }) => id === application.positionId).name,
      cvPath: '/api/applications/' + application.id + '/cv',
      assessment: state.assessments.get(assignment.interviewId) ?? null,
    });
  }
  items.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt) || compareId(a.id, b.id));
  return json({ items });
}

export function submitAssessment({ state, params, user, body }) {
  const { interviewId } = params;
  const appointment = [...state.schedule.assignments.values()]
    .find(({ assignment }) => state.schedule.confirmedAt && assignment?.interviewId === interviewId)?.assignment;
  if (appointment?.interviewerId !== user.id) notFound();
  const fields = new Fields();
  const input = fields.object(body, ['rating', 'feedback']);
  const rating = fields.integer(input.rating, 'rating', 1, 5);
  const feedback = fields.text(input.feedback, 'feedback', 2000, { min: 1 });
  fields.check();
  if (state.assessments.has(interviewId)) conflict('assessment_exists', 'An assessment already exists for this interview.');
  const assessment = { interviewId, interviewerId: user.id, rating, feedback, submittedAt: state.now };
  state.assessments.set(interviewId, assessment);
  return json({ assessment }, 201);
}

export function recordResult({ state, params, body }) {
  const application = applicationRecord(state, params.applicationId);
  const fields = new Fields();
  const input = fields.object(body, ['decision']);
  const decision = fields.choice(input.decision, 'decision', ['pass', 'fail']);
  fields.check();
  if (state.results.get(application.id)?.publishedAt) conflict('result_already_published', 'The published result is read-only.');
  const appointment = confirmedAssignment(state, application.id);
  if (!appointment || !state.assessments.has(appointment.interviewId)) {
    conflict('assessment_required', 'An assessment is required before recording a result.');
  }
  const result = { applicationId: application.id, decision, publishedAt: null };
  state.results.set(application.id, result);
  return json({ result });
}

export function publishResult({ state, params }) {
  const application = applicationRecord(state, params.applicationId);
  const previous = state.results.get(application.id);
  if (!previous) conflict('result_not_recorded', 'Record a result before publishing it.');
  if (previous.publishedAt) return json({ result: previous });
  const result = { ...previous, publishedAt: state.now };
  const position = positionsFor(state.campaign).find(({ id }) => id === application.positionId);
  const notification = {
    id: 'N-' + application.id,
    applicationId: application.id,
    type: 'result_published',
    message: 'Your result for ' + position.name + ' is available.',
    createdAt: state.now,
  };
  state.results.set(application.id, result);
  state.notifications.set(application.id, { applicantId: application.applicantId, notification });
  return json({ result });
}

export function listNotifications({ state, user }) {
  const items = [...state.notifications.values()].filter(({ applicantId }) => applicantId === user.id)
    .map(({ notification }) => notification)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt) || compareId(a.id, b.id));
  return json({ items });
}
