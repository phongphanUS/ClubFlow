import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAuth } from './auth.jsx';
import { FileAction } from './FileAction.jsx';
import { Field, FormFeedback, formIssue, useFormAction } from './forms.jsx';
import { PageHeading, PageState, ResourceState } from './ui.jsx';
import { useResource } from './useResource.js';
import { dateTime, idPath, slotLabel } from './workflow.js';

const listRoute = '/interviewer/interviews';

function Assessment({ interview, onAssessed, reload }) {
  const { authorizedRequest } = useAuth();
  const [rating, setRating] = useState('');
  const [feedback, setFeedback] = useState('');
  const action = useFormAction();
  const errors = action.error?.fields ?? {};

  function submit(event) {
    event.preventDefault();
    action.run(async () => {
      const fields = {};
      if (!/^[1-5]$/.test(rating)) fields.rating = 'Select a rating from 1 to 5.';
      const note = feedback.trim();
      if (!note || [...note].length > 2000) fields.feedback = 'Enter feedback of up to 2,000 characters.';
      if (Object.keys(fields).length) throw formIssue(fields);
      const { assessment } = await authorizedRequest('/api/interviews/' + idPath(interview.id) + '/assessment', {
        method: 'POST', body: { rating: Number(rating), feedback: note },
      });
      onAssessed(assessment);
    });
  }

  if (interview.assessment) return <section className="form-section">
    <h2>Assessment submitted</h2>
    <dl className="facts">
      <div><dt>Rating</dt><dd>{interview.assessment.rating} / 5</dd></div>
      <div><dt>Submitted (Vietnam time)</dt><dd>{dateTime(interview.assessment.submittedAt)}</dd></div>
    </dl>
    <div className="stack"><h3>Feedback</h3><p className="long-copy">{interview.assessment.feedback}</p></div>
  </section>;

  return <form className="form-section" onSubmit={submit} noValidate aria-busy={action.pending}>
    <h2>Submit assessment</h2>
    <p className="hint">Submit once after the interview. The Executive can read your rating and feedback.</p>
    <Field as="select" name="rating" label="Rating" value={rating} required disabled={action.pending} error={errors.rating}
      onChange={(event) => { setRating(event.target.value); action.clearField('rating'); }}>
      <option value="">Choose a rating</option>
      {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value} / 5</option>)}
    </Field>
    <Field as="textarea" name="feedback" label="Feedback" value={feedback} required rows={6} maxLength={2000}
      disabled={action.pending} error={errors.feedback}
      onChange={(event) => { setFeedback(event.target.value); action.clearField('feedback'); }} />
    <FormFeedback action={action} />
    <div className="actions">
      <button className="button" type="submit" disabled={action.pending || action.error?.code === 'assessment_exists'}>
        {action.pending ? 'Submitting…' : 'Submit assessment'}
      </button>
      {action.error?.code === 'assessment_exists' && <button className="button button-secondary" type="button" onClick={reload}>Reload interviews</button>}
    </div>
  </form>;
}

function InterviewViews({ initial, interviewId, reload }) {
  const [items, setItems] = useState(initial);
  if (interviewId) {
    const interview = items.find(({ id }) => id === interviewId);
    if (!interview) return <PageState title="Interview unavailable">
      <p>This interview is unavailable. Only your assigned interviews appear here after the schedule is confirmed.</p>
      <Link className="button" to={listRoute}>My interviews</Link>
    </PageState>;
    return <div className="workflow">
      <PageHeading title={interview.positionName + ' interview'} back={{ to: listRoute, label: 'My interviews' }}>
        {interview.applicantName} · {interview.applicationId}
      </PageHeading>
      <section className="form-section">
        <h2>Confirmed interview</h2>
        <dl className="facts">
          <div><dt>Time (Vietnam)</dt><dd>{slotLabel(interview)}</dd></div>
          <div><dt>Room</dt><dd>{interview.roomName}</dd></div>
        </dl>
        <FileAction path={interview.cvPath} filename={interview.applicationId + '-cv.pdf'} label="View CV" preview />
      </section>
      <Assessment key={interview.id} interview={interview} reload={reload} onAssessed={(assessment) => {
        setItems((current) => current.map((item) => item.id === interview.id ? { ...item, assessment } : item));
      }} />
    </div>;
  }
  return <div className="workflow">
    <PageHeading title="My interviews" back={{ to: '/interviewer', label: 'Interviewer workspace' }}>
      Interviews assigned to you after schedule confirmation.
    </PageHeading>
    <p>{items.length} {items.length === 1 ? 'interview' : 'interviews'}</p>
    {!items.length && <p className="notice">There are no confirmed interviews assigned to you.</p>}
    <ul className="record-list">
      {items.map((item) => <li key={item.id}>
        <h2><Link to={listRoute + '/' + idPath(item.id)}>{item.positionName} · {item.applicantName}</Link></h2>
        <dl className="facts">
          <div><dt>Time (Vietnam)</dt><dd>{slotLabel(item)}</dd></div>
          <div><dt>Room</dt><dd>{item.roomName}</dd></div>
          <div><dt>Assessment</dt><dd>{item.assessment ? 'Submitted' : 'Pending'}</dd></div>
        </dl>
      </li>)}
    </ul>
  </div>;
}

export function Interviews() {
  const { interviewId } = useParams();
  const { authorizedRequest } = useAuth();
  const resource = useResource('/api/me/interviews', authorizedRequest);
  return <ResourceState resource={resource} subject="interviews">
    {({ items }) => <InterviewViews initial={items} interviewId={interviewId} reload={resource.retry} />}
  </ResourceState>;
}
