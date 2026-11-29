import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useAuth } from './auth.jsx';
import { Field, FormFeedback, formIssue, useFormAction } from './forms.jsx';
import { PageHeading, ResourceState } from './ui.jsx';
import { useResource } from './useResource.js';
import {
  applicationApiPath, campaignApiPath, dateTime, executiveCampaignPath, idPath, ownApplicationPath, resultLabels,
} from './workflow.js';

function ResultList({ campaignId }) {
  const { authorizedRequest } = useAuth();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1);
  const root = executiveCampaignPath(campaignId);
  const resource = useResource(campaignApiPath(campaignId) + '/applications?status=shortlisted&page=' + page, authorizedRequest);
  return <ResourceState resource={resource} subject="recruitment results" missing={{
    title: 'Results unavailable', content: <p>Create the campaign before releasing results.</p>,
  }}>
    {({ items, pagination }) => <div className="workflow">
      <PageHeading title="Recruitment results" back={{ to: '/executive', label: 'Executive workspace' }}>
        Release a result for each application after its interview assessment.
      </PageHeading>
      <p>{pagination.totalItems} shortlisted {pagination.totalItems === 1 ? 'application' : 'applications'}</p>
      {!items.length && <p className="notice">No shortlisted applications are on this page.</p>}
      <ul className="record-list">
        {items.map((item) => <li key={item.id}>
          <h2><Link to={root + '/results/' + idPath(item.id)}>{item.positionName} · {item.id}</Link></h2>
          <p>{item.applicantName}</p>
          <p>{item.result ? 'Published · ' + resultLabels[item.result.decision] :
            item.interview ? 'Confirmed interview' : 'Awaiting schedule confirmation'}</p>
        </li>)}
      </ul>
      {(page > 1 || page * pagination.pageSize < pagination.totalItems) && <nav className="actions" aria-label="Result pages">
        <button type="button" className="button button-secondary" disabled={page <= 1}
          onClick={() => setParams({ page: page - 1 })}>Previous page</button>
        <button type="button" className="button button-secondary" disabled={page * pagination.pageSize >= pagination.totalItems}
          onClick={() => setParams({ page: page + 1 })}>Next page</button>
      </nav>}
    </div>}
  </ResourceState>;
}

function ResultForm({ application }) {
  const { authorizedRequest } = useAuth();
  const { summary, assessment } = application;
  const [result, setResult] = useState(application.resultDraft);
  const [decision, setDecision] = useState(result?.decision ?? '');
  const [confirming, setConfirming] = useState(false);
  const action = useFormAction();
  const path = applicationApiPath(summary.id) + '/result';

  function save(event) {
    event.preventDefault();
    action.run(async () => {
      if (!Object.hasOwn(resultLabels, decision)) throw formIssue({ decision: 'Select Pass or Fail.' });
      const { result: next } = await authorizedRequest(path, { method: 'PUT', body: { decision } });
      setResult(next);
    }, 'Result draft saved.');
  }

  function publish() {
    action.run(async () => {
      const { result: next } = await authorizedRequest(path + '/publish', { method: 'POST' });
      setResult(next);
      setConfirming(false);
    }, 'Result published. The applicant was notified.');
  }

  return <>
    {assessment ? <section className="form-section">
      <h2>Interview assessment</h2>
      <dl className="facts">
        <div><dt>Rating</dt><dd>{assessment.rating} / 5</dd></div>
        <div><dt>Submitted (Vietnam time)</dt><dd>{dateTime(assessment.submittedAt)}</dd></div>
      </dl>
      <div className="stack"><h3>Feedback</h3><p className="long-copy">{assessment.feedback}</p></div>
    </section> : <p className="notice">
      {summary.interview ? 'The assigned interviewer must submit an assessment before you can record a result.'
        : 'Confirm the interview schedule and obtain an assessment before recording a result.'}
    </p>}
    {result?.publishedAt ? <section className="form-section">
      <h2>Published result</h2>
      <p><strong>{resultLabels[result.decision]}</strong> · {dateTime(result.publishedAt)} Vietnam time</p>
      <p>The application result is read only.</p>
      <FormFeedback action={action} />
    </section> : assessment && <form className="form-section" noValidate onSubmit={save} aria-busy={action.pending}>
      <h2>Result draft</h2>
      <p className="hint">Only Executives see the draft. Publishing sends the result to this applicant.</p>
      <Field as="select" label="Decision" name="decision" value={decision} required disabled={action.pending || confirming}
        error={action.error?.fields?.decision} onChange={(event) => {
          setDecision(event.target.value); action.clearField('decision');
        }}>
        <option value="">Choose Pass or Fail</option>
        {Object.entries(resultLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </Field>
      <FormFeedback action={action} />
      {confirming ? <div className="notice stack">
        <p>Publish {resultLabels[result.decision]} for {summary.positionName} ({summary.id})?</p>
        <div className="actions">
          <button className="button" type="button" disabled={action.pending} onClick={publish}>Confirm publication</button>
          <button className="text-link" type="button" disabled={action.pending} onClick={() => setConfirming(false)}>Cancel</button>
        </div>
      </div> : <div className="actions">
        <button className="button button-secondary" type="submit" disabled={action.pending}>Save result draft</button>
        <button className="button" type="button" disabled={action.pending || result?.decision !== decision}
          onClick={() => setConfirming(true)}>Publish result</button>
      </div>}
    </form>}
  </>;
}

function ResultDetail({ campaignId, applicationId }) {
  const { authorizedRequest } = useAuth();
  const resource = useResource(applicationApiPath(applicationId), authorizedRequest);
  const root = executiveCampaignPath(campaignId);
  return <ResourceState resource={resource} subject="application result" missing={{
    title: 'Application unavailable', content: <p>Review a current application before recording its result.</p>,
  }}>
    {({ application }) => <div className="workflow">
      <PageHeading title={application.summary.campaignId === campaignId ? application.summary.positionName + ' result' : 'Application unavailable'}
        back={{ to: root + '/results', label: 'Recruitment results' }}>
        {application.summary.campaignId === campaignId && (application.summary.applicantName + ' · ' + application.summary.id)}
      </PageHeading>
      {application.summary.campaignId === campaignId
        ? <ResultForm key={applicationId} application={application} />
        : <p>This application does not belong to the selected campaign.</p>}
    </div>}
  </ResourceState>;
}

export function Results() {
  const { campaignId, applicationId } = useParams();
  return applicationId ? <ResultDetail campaignId={campaignId} applicationId={applicationId} />
    : <ResultList campaignId={campaignId} />;
}

export function Notifications() {
  const { authorizedRequest } = useAuth();
  const resource = useResource('/api/me/notifications', authorizedRequest);
  return <ResourceState resource={resource} subject="notifications">
    {({ items }) => <div className="workflow">
      <PageHeading title="Notifications" back={{ to: '/applicant', label: 'Applicant workspace' }} />
      <p>{items.length} {items.length === 1 ? 'notification' : 'notifications'}</p>
      {!items.length && <p className="notice">You have no result notifications.</p>}
      <ul className="record-list">
        {items.map((item) => <li key={item.id}>
          <h2>Application {item.applicationId} result</h2>
          <p>{item.message}</p>
          <p className="hint"><time dateTime={item.createdAt}>{dateTime(item.createdAt)}</time> Vietnam time</p>
          <div><Link className="text-link" to={ownApplicationPath(item.applicationId)}>View application {item.applicationId}</Link></div>
        </li>)}
      </ul>
    </div>}
  </ResourceState>;
}
