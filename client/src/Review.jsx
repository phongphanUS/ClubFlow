import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useAuth } from './auth.jsx';
import { CandidateStatus } from './Applicant.jsx';
import { FileAction } from './FileAction.jsx';
import { Field, FormFeedback, formIssue, useFormAction } from './forms.jsx';
import { PageHeading, ResourceState } from './ui.jsx';
import { useResource } from './useResource.js';
import { applicationApiPath, campaignApiPath, dateTime, executiveCampaignPath, idPath, screeningLabels } from './workflow.js';

const orders = [
  ['submittedAt:desc', 'Newest first'], ['submittedAt:asc', 'Oldest first'],
  ['applicantName:asc', 'Applicant A–Z'], ['applicantName:desc', 'Applicant Z–A'],
  ['positionName:asc', 'Position A–Z'], ['positionName:desc', 'Position Z–A'],
];
const metrics = [['total', 'Total'], ['submitted', 'Submitted'], ['shortlisted', 'Shortlisted'], ['rejected', 'Rejected']];

function ScreenApplication({ application, locked, onSaved }) {
  const { authorizedRequest } = useAuth();
  const [record, setRecord] = useState(application);
  const [note, setNote] = useState(application.internalNote);
  const action = useFormAction();
  const { summary, student, motivation, cv } = record;
  const path = applicationApiPath(summary.id);

  function save(decision) {
    action.run(async () => {
      if ([...note].length > 2000) throw formIssue({ internalNote: 'Use at most 2,000 characters.' });
      const { application: updated } = await authorizedRequest(path + '/screening', {
        method: 'PATCH', body: { internalNote: note, ...(decision && { screeningStatus: decision }) },
      });
      setRecord(updated);
      setNote(updated.internalNote);
      onSaved();
    }, decision ? 'Screening decision saved.' : 'Note saved.');
  }

  return (
    <>
      <CandidateStatus summary={summary} />
      <dl className="facts">
        <div><dt>Student ID</dt><dd>{student.studentId}</dd></div>
        <div><dt>Email</dt><dd>{student.email}</dd></div>
        <div><dt>Phone</dt><dd>{student.phone}</dd></div>
        <div><dt>Submitted</dt><dd>{dateTime(summary.submittedAt)}</dd></div>
      </dl>
      <div className="stack">
        <h3>Motivation</h3><p className="long-copy">{motivation}</p>
        <FileAction path={path + '/cv'} filename={cv.fileName} label="View CV" preview />
      </div>
      <form className="stack" noValidate onSubmit={(event) => { event.preventDefault(); save(); }} aria-busy={action.pending}>
        <h3>Screening note</h3>
        <Field label="Internal note" name="internalNote" as="textarea" value={note} maxLength={2000}
          error={action.error?.fields?.internalNote} disabled={locked || action.pending}
          hint="Visible to Executives only." onChange={(event) => { setNote(event.target.value); action.clearField('internalNote'); }} />
        {locked ? <p className="notice">Screening is read only after schedule confirmation.</p> : (
          <div className="actions">
            <button className="button" type="button" disabled={action.pending} onClick={() => save('shortlisted')}>Shortlist Candidate</button>
            <button className="button button-secondary" type="button" disabled={action.pending} onClick={() => save('rejected')}>Reject</button>
            <button className="button button-secondary" type="submit" disabled={action.pending}>Save note</button>
          </div>
        )}
        <FormFeedback action={action} />
      </form>
    </>
  );
}

function Detail({ id, campaign, onSaved, close }) {
  const { authorizedRequest } = useAuth();
  const resource = useResource(applicationApiPath(id), authorizedRequest);
  return (
    <section className="form-section review-detail" aria-labelledby="review-detail-title">
      <div className="actions"><h2 id="review-detail-title">Application {id}</h2>
        <Link className="text-link" to={close}>Close details</Link></div>
      {resource.loading && <p role="status">Loading application…</p>}
      {resource.error && <div className="stack">
        <p className="form-error" role="alert">{resource.error.message}</p>
        {resource.error.status !== 404 && <button className="button" type="button" onClick={resource.retry}>Retry application details</button>}
      </div>}
      {resource.data && (resource.data.application.summary.campaignId === campaign.id
        ? <><ScreenApplication key={id} application={resource.data.application} locked={campaign.locked} onSaved={onSaved} />
          {resource.data.application.summary.interview && <Link className="text-link"
            to={executiveCampaignPath(campaign.id) + '/results/' + idPath(id)}>Review recruitment result</Link>}</>
        : <p>This application does not belong to the selected campaign.</p>)}
    </section>
  );
}

function ReviewTable({ data, selected, query, listPath }) {
  return (
    <div className="table-scroll" role="region" aria-label="Application review table" tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Application</th><th scope="col">Position</th><th scope="col">Screening</th><th scope="col">Submitted</th></tr></thead>
        <tbody>
          {data.items.map((record) => (
            <tr key={record.id} className={selected === record.id ? 'selected-row' : undefined}>
              <th scope="row"><Link className="text-link" aria-current={selected === record.id ? 'page' : undefined}
                to={listPath + '/' + idPath(record.id) + query}>{record.applicantName} · {record.id}</Link></th>
              <td>{record.positionName}</td><td><span className="status-chip">{screeningLabels[record.screeningStatus]}</span></td>
              <td><time dateTime={record.submittedAt}>{dateTime(record.submittedAt)}</time></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReviewList({ campaign, selected }) {
  const { authorizedRequest } = useAuth();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [search, setSearch] = useState(q);
  const debounce = useRef(null);
  useEffect(() => { setSearch(q); }, [q]);
  useEffect(() => () => window.clearTimeout(debounce.current), []);

  const apiPath = campaignApiPath(campaign.id) + '/applications';
  const root = executiveCampaignPath(campaign.id);
  const listPath = root + '/applications';
  const query = params.size ? '?' + params.toString() : '';
  const selection = params.get('positionId') ?? '';
  const status = params.get('status') ?? '';
  const order = (params.get('sort') ?? 'submittedAt') + ':' + (params.get('order') ?? 'desc');
  const page = Number(params.get('page')) || 1;
  const pageSize = Number(params.get('pageSize')) || 20;
  const filters = new URLSearchParams(params);
  filters.delete('page');
  filters.delete('pageSize');
  const csvPath = apiPath + '.csv' + (filters.size ? '?' + filters.toString() : '');
  const resource = useResource(apiPath + query, authorizedRequest);

  function change(patch, resetPage = true) {
    window.clearTimeout(debounce.current);
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (resetPage) next.delete('page');
      for (const [key, value] of Object.entries(patch)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    }, { replace: resetPage });
  }
  function changeSearch(value) {
    setSearch(value);
    window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => change({ q: value.trim() }), 350);
  }

  const statistics = resource.data?.statistics;
  return (
    <div className="workflow">
      <PageHeading title="Application review" back={{ to: '/executive', label: 'Executive workspace' }}
        actions={statistics?.shortlisted > 0 && <Link className="button" to={root + '/schedule'}>Continue to Interview Scheduling</Link>}>
        {campaign.name}
      </PageHeading>
      {statistics && <dl className="statistics">
        {metrics.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{statistics[key]}</dd></div>)}
      </dl>}
      <form className="form-section" role="search" aria-label="Filter applications" onSubmit={(event) => {
        event.preventDefault(); change({ q: search.trim() });
      }}>
        <div className="form-grid">
          <Field label="Search applications" name="q" type="search" value={search} maxLength={100}
            onChange={(event) => changeSearch(event.target.value)} />
          <Field label="Position" name="positionId" as="select" value={selection}
            onChange={(event) => change({ positionId: event.target.value, q: search.trim() })}>
            <option value="">All positions</option>
            {campaign.departments.flatMap(({ positions }) => positions).map(({ id, name }) => <option value={id} key={id}>{name}</option>)}
          </Field>
          <Field label="Screening status" name="status" as="select" value={status}
            onChange={(event) => change({ status: event.target.value, q: search.trim() })}>
            <option value="">All statuses</option>
            {Object.entries(screeningLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
          </Field>
          <Field label="Sort applications" name="sort" as="select" value={order}
            onChange={(event) => {
              const [sort, direction] = event.target.value.split(':');
              change({ sort, order: direction, q: search.trim() });
            }}>
            {orders.map(([key, label]) => <option value={key} key={key}>{label}</option>)}
          </Field>
          <Field label="Rows per page" name="pageSize" as="select" value={pageSize}
            onChange={(event) => change({ pageSize: event.target.value, q: search.trim() })}>
            {[...new Set([5, 10, 20, 50, pageSize])].sort((a, b) => a - b).map((count) => <option key={count} value={count}>{count}</option>)}
          </Field>
        </div>
        <div className="actions">
          <button className="button button-secondary" type="submit">Search</button>
          <button className="text-link" type="button" onClick={() => {
            window.clearTimeout(debounce.current); setSearch(''); setParams({}, { replace: true });
          }}>Clear filters</button>
        </div>
      </form>
      <div className={selected ? 'review-layout with-detail' : 'review-layout'}>
        <section className="stack" aria-labelledby="review-list-title">
          <div className="heading-row">
            <h2 id="review-list-title">Applications</h2>
            <FileAction path={csvPath} filename="applications.csv" label="Export applications CSV" />
          </div>
          {resource.loading && <p role="status">Loading applications…</p>}
          {resource.error && <div className="stack"><p className="form-error" role="alert">{resource.error.message}</p>
            <button className="button" type="button" onClick={resource.retry}>Retry applications</button></div>}
          {!!resource.data && <>
            <p role="status">{resource.data.pagination.totalItems} matching applications</p>
            {resource.data.items.length
              ? <ReviewTable data={resource.data} selected={selected} query={query} listPath={listPath} />
              : <p className="notice">No applications match these filters.</p>}
            {(page > 1 || page * pageSize < resource.data.pagination.totalItems) && <nav className="actions" aria-label="Application pages">
              <button className="button button-secondary" type="button" disabled={page <= 1}
                onClick={() => change({ page: page - 1 }, false)}>Previous page</button>
              <p>Page {page}</p>
              <button className="button button-secondary" type="button" disabled={page * pageSize >= resource.data.pagination.totalItems}
                onClick={() => change({ page: page + 1 }, false)}>Next page</button>
            </nav>}
          </>}
        </section>
        {selected && <Detail key={selected} id={selected} campaign={campaign} onSaved={resource.retry} close={listPath + query} />}
      </div>
    </div>
  );
}

export function ApplicationReview() {
  const { campaignId, applicationId } = useParams();
  const { authorizedRequest } = useAuth();
  const resource = useResource(campaignApiPath(campaignId), authorizedRequest);
  return (
    <ResourceState resource={resource} subject="campaign" missing={{
      title: 'Application review unavailable', content: <p>Create a campaign to review its applications.</p>,
    }}>
      {({ campaign }) => <ReviewList key={campaign.id} campaign={campaign} selected={applicationId} />}
    </ResourceState>
  );
}
