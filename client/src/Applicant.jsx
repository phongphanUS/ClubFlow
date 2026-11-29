import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useAuth } from './auth.jsx';
import { Choices, Field, FormFeedback, formIssue, useFormAction } from './forms.jsx';
import { PageHeading, PageState, ResourceState, SectionLinks } from './ui.jsx';
import { useResource } from './useResource.js';
import {
  applicationApiPath, campaignApiPath, campaignPhases, dateTime, ownApplicationPath,
  resultLabels, screeningLabels, slotLabel,
} from './workflow.js';

const campaignPath = '/api/campaigns/current';
const publicBack = { to: '/', label: 'Public campaign' };
const appsBack = { to: '/applicant/applications', label: 'My applications' };
const wordCount = (value) => value.trim().split(/\s+/u).filter(Boolean).length;
const contactFields = [
  ['studentName', 'Full name', 'text', 120, 'name'],
  ['studentId', 'Student ID', 'text', 32, 'off'],
  ['email', 'Email address', 'email', 254, 'email'],
  ['phone', 'Phone number', 'tel', 25, 'tel'],
];

async function validate(values, selection, cv) {
  const fields = {};
  if (!values.studentName || [...values.studentName].length > 120) fields.studentName = 'Enter your full name (up to 120 characters).';
  if (!/^[a-z0-9_-]{1,32}$/i.test(values.studentId)) fields.studentId = 'Use letters, digits, hyphens or underscores.';
  if (values.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) fields.email = 'Enter a valid email address.';
  if (!/^[0-9+() -]{7,25}$/.test(values.phone) || values.phone.replace(/\D/g, '').length < 7) fields.phone = 'Enter a phone number with at least seven digits.';
  if (!wordCount(values.motivation) || wordCount(values.motivation) > 300) fields.motivation = 'Enter a statement of 1 to 300 words.';
  if (!selection.length) fields.availabilitySlotIds = 'Select at least one slot.';
  if (!cv || !cv.size) fields.cv = 'Select a PDF CV.';
  else if (cv.size > 5_242_880) fields.cv = 'The CV must be 5 MB or smaller.';
  else if (cv.type !== 'application/pdf' || !/^[^/\\\x00-\x1f]{1,116}\.pdf$/iu.test(cv.name) ||
    await cv.slice(0, 5).text() !== '%PDF-') fields.cv = 'Select a valid PDF file with a .pdf filename.';
  return fields;
}

function ApplicationForm({ campaign, position, slots }) {
  const { user, authorizedRequest } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ studentName: user.name, studentId: '', email: user.email, phone: '', motivation: '' });
  const [selection, setSelection] = useState([]);
  const [cv, setCv] = useState(null);
  const action = useFormAction();
  const errors = action.error?.fields ?? {};
  const closed = ['applications_closed', 'applications_not_open'].includes(action.error?.code);

  function edit(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
    action.clearField(key);
  }

  function submit(event) {
    event.preventDefault();
    action.run(async () => {
      const input = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.trim()]));
      const fields = await validate(input, selection, cv);
      if (Object.keys(fields).length) throw formIssue(fields);
      const body = new FormData();
      for (const [key, value] of Object.entries(input)) body.append(key, value);
      body.append('positionId', position.id);
      for (const id of selection) body.append('availabilitySlotIds', id);
      body.append('cv', cv);
      try {
        const { application } = await authorizedRequest(campaignApiPath(campaign.id) + '/applications', { method: 'POST', body });
        navigate(ownApplicationPath(application.summary.id), { replace: true, state: { notice: 'Application submitted.' } });
      } catch (issue) {
        if (issue.code === 'duplicate_application' && issue.details?.applicationId) {
          navigate(ownApplicationPath(issue.details.applicationId), { replace: true, state: { notice: issue.message } });
          return;
        }
        throw issue;
      }
    });
  }

  return (
    <div className="workflow">
      <PageHeading title={'Apply for ' + position.name} back={publicBack}>{campaign.name}</PageHeading>
      {!slots.length && <p className="notice">No interview slots are available for this campaign. Check again before the application deadline.</p>}
      <SectionLinks sections={[
        ['application-details', 'Student details'], ['application-materials', 'CV and motivation'], ['application-slots', 'Availability'],
      ]} />
      <form className="stack editor-form" noValidate onSubmit={submit} aria-busy={action.pending}>
        <fieldset id="application-details" tabIndex={-1} className="form-section" disabled={action.pending}>
          <legend>Student details</legend>
          <div className="form-grid">
            {contactFields.map(([key, label, type, maxLength, autoComplete]) => (
              <Field key={key} label={label} name={key} type={type} maxLength={maxLength} autoComplete={autoComplete} required
                value={values[key]} error={errors[key]} onChange={(event) => edit(key, event.target.value)} />
            ))}
          </div>
        </fieldset>
        <fieldset id="application-materials" tabIndex={-1} className="form-section" disabled={action.pending}>
          <legend>CV and motivation</legend>
          <Field label="CV PDF" name="cv" type="file" accept=".pdf,application/pdf" required
            hint="One PDF, up to 5 MB." error={errors.cv} onChange={(event) => {
              setCv(event.target.files[0] ?? null);
              action.clearField('cv');
            }} />
          <Field label="Motivation" name="motivation" as="textarea" rows={6} required value={values.motivation}
            hint={wordCount(values.motivation) + ' / 300 words'} error={errors.motivation}
            onChange={(event) => edit('motivation', event.target.value)} />
        </fieldset>
        <fieldset id="application-slots" tabIndex={-1} className="form-section" disabled={action.pending}>
          <legend>Interview availability (Vietnam time)</legend>
          <Choices legend="Slots you can attend" name="availabilitySlotIds" value={selection}
            options={slots.map((slot) => ({ id: slot.id, name: slotLabel(slot) }))}
            error={errors.availabilitySlotIds} onChange={(value) => {
              setSelection(value);
              action.clearField('availabilitySlotIds');
            }} />
        </fieldset>
        <FormFeedback action={action} />
        <div className="action-footer"><button className="button" type="submit" disabled={action.pending || !slots.length || closed}>
          {action.pending ? 'Submitting…' : 'Submit application'}
        </button></div>
      </form>
    </div>
  );
}

function PositionSlots({ campaign, position }) {
  const { authorizedRequest } = useAuth();
  const resource = useResource(campaignApiPath(campaign.id) + '/application-slots', authorizedRequest);
  return (
    <ResourceState resource={resource} subject="application form">
      {({ items }) => <ApplicationForm campaign={campaign} position={position} slots={items} />}
    </ResourceState>
  );
}

export function ApplicationEntry() {
  const { campaignId, positionId } = useParams();
  const { authorizedRequest } = useAuth();
  const resource = useResource(campaignPath, authorizedRequest);
  return (
    <ResourceState resource={resource} subject="position">
      {({ campaign }) => {
        const position = campaign?.id === campaignId && campaign.departments.flatMap(({ positions }) => positions)
          .find(({ id }) => id === positionId);
        if (!position) return <PageState title="Position unavailable"><p>This position is not listed in the published campaign.</p>
          <Link className="button button-secondary" to="/">Back to campaign</Link></PageState>;
        if (campaign.applicationState !== 'open') return <PageState title={'Apply for ' + position.name}>
          <p>{campaignPhases[campaign.applicationState]}.</p>
          <Link className="button button-secondary" to={appsBack.to}>{appsBack.label}</Link>
        </PageState>;
        return <PositionSlots key={positionId} campaign={campaign} position={position} />;
      }}
    </ResourceState>
  );
}

export function CandidateStatus({ summary }) {
  return (
    <dl className="facts">
      <div><dt>Screening</dt><dd>{screeningLabels[summary.screeningStatus]}</dd></div>
      <div><dt>Interview</dt><dd>{summary.interview
        ? <>{slotLabel(summary.interview)} · {summary.interview.roomName}</> : 'No confirmed interview'}</dd></div>
      <div><dt>Result</dt><dd>{summary.result ? resultLabels[summary.result.decision] : 'No published result'}</dd></div>
    </dl>
  );
}

function OwnList({ campaign }) {
  const { authorizedRequest } = useAuth();
  const [search, setSearch] = useSearchParams();
  const page = Math.max(1, Number.parseInt(search.get('page'), 10) || 1);
  const resource = useResource(campaignApiPath(campaign.id) + '/applications?page=' + page, authorizedRequest);
  return (
    <ResourceState resource={resource} subject="your applications">
      {({ items, pagination }) => <div className="workflow">
        <PageHeading title="My applications" back={{ to: '/applicant', label: 'Applicant workspace' }}>{campaign.name}</PageHeading>
        <p>{pagination.totalItems} {pagination.totalItems === 1 ? 'application' : 'applications'}</p>
        {!items.length && <p className="notice">No applications on this page.</p>}
        <ul className="record-list">
          {items.map((application) => <li key={application.id}>
            <h2><Link to={ownApplicationPath(application.id)}>{application.positionName} · {application.id}</Link></h2>
            <CandidateStatus summary={application} />
          </li>)}
        </ul>
        {(page > 1 || page * pagination.pageSize < pagination.totalItems) && <div className="actions">
          <button type="button" className="button button-secondary" disabled={page <= 1}
            onClick={() => setSearch({ page: page - 1 })}>Previous page</button>
          <button type="button" className="button button-secondary" disabled={page * pagination.pageSize >= pagination.totalItems}
            onClick={() => setSearch({ page: page + 1 })}>Next page</button>
        </div>}
      </div>}
    </ResourceState>
  );
}

export function MyApplications() {
  const { authorizedRequest } = useAuth();
  const resource = useResource(campaignPath, authorizedRequest);
  return (
    <ResourceState resource={resource} subject="campaign">
      {({ campaign }) => campaign ? <OwnList campaign={campaign} /> : <PageState title="My applications">
        <p>There is no published campaign to apply to.</p><Link className="button" to="/">View public campaign</Link>
      </PageState>}
    </ResourceState>
  );
}

export function MyApplication({ notice }) {
  const { applicationId } = useParams();
  const { authorizedRequest } = useAuth();
  const resource = useResource(applicationApiPath(applicationId), authorizedRequest);
  return (
    <ResourceState resource={resource} subject="application" missing={{
      title: 'Application unavailable', content: <><p>This application is unavailable for your account.</p>
        <Link className="button" to={appsBack.to}>{appsBack.label}</Link></>,
    }}>
      {({ application }) => <div className="workflow">
        <PageHeading title={application.summary.positionName + ' application'} back={appsBack}>{application.summary.id}</PageHeading>
        {notice && <p className="notice" role="status">{notice}</p>}
        <section className="form-section">
          <h2>Application status</h2>
          <CandidateStatus summary={application.summary} />
        </section>
        <section className="form-section">
          <h2>Submitted details</h2>
          <dl className="facts">
            <div><dt>Applicant</dt><dd>{application.student.name}</dd></div>
            <div><dt>Submitted</dt><dd>{dateTime(application.summary.submittedAt)}</dd></div>
            <div><dt>CV</dt><dd>{application.cv.fileName}</dd></div>
            <div><dt>Motivation</dt><dd className="long-copy">{application.motivation}</dd></div>
          </dl>
        </section>
      </div>}
    </ResourceState>
  );
}
