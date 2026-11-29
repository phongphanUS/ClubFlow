import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAuth } from './auth.jsx';
import { FileAction } from './FileAction.jsx';
import { Field, FormFeedback, formIssue, useFormAction } from './forms.jsx';
import { PageHeading, ResourceState } from './ui.jsx';
import { useResource } from './useResource.js';
import { applicationApiPath, campaignApiPath, dateTime, executiveCampaignPath, idPath, localDateTime, slotLabel } from './workflow.js';

const rowLabels = { proposed: 'Proposed', unassigned: 'Unassigned', conflict: 'Conflict', confirmed: 'Confirmed' };
const blockerLabels = {
  applications_open: 'Close applications before confirming.',
  screening_incomplete: 'Finish screening every submitted application.',
  schedule_not_generated: 'Generate a schedule draft.',
  unassigned: 'Assign a valid interview slot to every shortlisted application.',
  conflict: 'Resolve all overlapping assignments.',
};

function Counts({ schedule }) {
  return <dl className="statistics">
    <div><dt>Total</dt><dd>{schedule.rows.length}</dd></div>
    {Object.entries(rowLabels).map(([key, label]) => (
      <div key={key}><dt>{label}</dt><dd>{schedule.counts[key]}</dd></div>
    ))}
  </dl>;
}

function ScheduleRows({ rows, onEdit }) {
  if (!rows.length) return <p className="notice">No shortlisted applications are scheduled in this view.</p>;
  return (
    <div className="table-scroll" role="region" aria-label="Interview schedule table" tabIndex={0}>
      <table>
        <thead><tr>
          <th scope="col">Application</th><th scope="col">Time (Vietnam)</th><th scope="col">Interviewer</th>
          <th scope="col">Room</th><th scope="col">Status</th>{onEdit && <th scope="col">Action</th>}
        </tr></thead>
        <tbody>
          {rows.map((row) => {
            const { applicationId, applicantName, positionName, status, assignment, reason, conflicts } = row;
            const key = status === 'unassigned' ? 'Assign Slot' : status === 'conflict' ? 'Resolve' : 'Edit';
            return <tr key={applicationId}>
              <th scope="row">{applicationId} · {applicantName}<br /><span className="hint">{positionName}</span></th>
              <td>{assignment ? slotLabel(assignment) : '—'}</td>
              <td>{assignment?.interviewerName ?? '—'}</td><td>{assignment?.roomName ?? '—'}</td>
              <td><span className={'status-chip status-' + status}>{rowLabels[status]}</span>
                {reason && <p className="hint">{reason.message}</p>}
                {!!conflicts.length && <ul className="conflict-list">
                  {conflicts.map(({ type, applicationId: other }) => <li key={type + other}>{type} overlap with {other}</li>)}
                </ul>}
              </td>
              {onEdit && <td><button type="button" className="button button-secondary"
                id={'assignment-control-' + idPath(applicationId)}
                aria-label={key + ' ' + applicationId} onClick={() => onEdit(applicationId)}>{key}</button></td>}
            </tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

function initialSettings(schedule, setup) {
  if (schedule.settings) return schedule.settings;
  const first = setup.slots[0];
  const start = localDateTime(first?.startsAt);
  const date = start.slice(0, 10);
  const last = setup.slots.filter(({ startsAt }) => localDateTime(startsAt).slice(0, 10) === date).at(-1);
  return { date, startTime: start.slice(11), endTime: localDateTime(last?.endsAt).slice(11), durationMinutes: setup.durationMinutes };
}

function minutesSinceMidnight(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function GenerateForm({ schedule, setup, setSchedule, onGenerate, path }) {
  const { authorizedRequest } = useAuth();
  const [values, setValues] = useState(() => initialSettings(schedule, setup));
  const action = useFormAction();
  const errors = action.error?.fields ?? {};
  const entries = [['date', 'Interview date', 'date'], ['startTime', 'Window starts', 'time'], ['endTime', 'Window ends', 'time']];
  function submit(event) {
    event.preventDefault();
    action.run(async () => {
      const fields = {};
      for (const [key, label] of entries) if (!values[key]) fields[key] = 'Choose ' + label.toLowerCase() + '.';
      if (values.startTime && values.endTime) {
        const duration = minutesSinceMidnight(values.endTime) - minutesSinceMidnight(values.startTime);
        if (duration < values.durationMinutes) fields.endTime = 'End after at least one full slot.';
      }
      if (Object.keys(fields).length) throw formIssue(fields);
      const updated = await authorizedRequest(path + '/generate', { method: 'POST', body: values });
      setSchedule(updated);
      onGenerate();
    }, 'Schedule draft generated.');
  }
  return (
    <form className="form-section" onSubmit={submit} noValidate aria-busy={action.pending}>
      <h2>Generate interview schedule</h2>
      <p>Slot duration <strong>{setup.durationMinutes} minutes</strong></p>
      <div><Link className="text-link" to={executiveCampaignPath(schedule.campaignId) + '/interview-setup'}>Edit interview setup</Link></div>
      {!setup.slots.length && <p className="hint">Add time slots in Interview setup before generating a schedule.</p>}
      <div className="form-grid">
        {entries.map(([key, label, type]) => <Field key={key} name={key} label={label} type={type} required
          value={values[key]} error={errors[key]} disabled={action.pending}
          onChange={(event) => { setValues((current) => ({ ...current, [key]: event.target.value })); action.clearField(key); }} />)}
      </div>
      <FormFeedback action={action} />
      <button className="button" type="submit" disabled={action.pending}>
        {action.pending ? 'Generating…' : schedule.state === 'draft' ? 'Regenerate draft' : 'Generate draft'}
      </button>
    </form>
  );
}

function AssignmentForm({ row, application, setup, schedule, path, onUpdated, close, reload }) {
  const { authorizedRequest } = useAuth();
  const [selection, setSelection] = useState({
    slotId: row.assignment?.slotId ?? '', interviewerId: row.assignment?.interviewerId ?? '', roomId: row.assignment?.roomId ?? '',
  });
  const action = useFormAction();
  const { settings } = schedule;
  const windowStart = settings.date + 'T' + settings.startTime;
  const windowEnd = settings.date + 'T' + settings.endTime;
  const choices = setup.slots.filter((slot) => application.availabilitySlotIds.includes(slot.id)
    && localDateTime(slot.startsAt) >= windowStart && localDateTime(slot.endsAt) <= windowEnd);
  const staffForSlot = (slotId) => setup.interviewers.filter((staff) => (
    staff.positionIds.includes(row.positionId) && staff.availableSlotIds.includes(slotId)
  ));
  const staffIds = staffForSlot(selection.slotId).map(({ interviewerId }) => interviewerId);
  const interviewers = setup.interviewerOptions.filter(({ id }) => staffIds.includes(id));
  const rooms = setup.roomOptions.filter(({ id }) => setup.roomIds.includes(id));
  const errors = action.error?.fields ?? {};

  function update(key, value) {
    setSelection((current) => {
      const next = { ...current, [key]: value };
      if (key === 'slotId' && !staffForSlot(value).some(({ interviewerId }) => next.interviewerId === interviewerId)) {
        next.interviewerId = '';
      }
      return next;
    });
    action.clearField('assignment.' + key);
  }

  function save(clear = false) {
    action.run(async () => {
      const fields = {};
      if (!clear) {
        for (const [key, value] of Object.entries(selection)) if (!value) fields['assignment.' + key] = 'Select an option.';
      }
      if (Object.keys(fields).length) throw formIssue(fields);
      const updated = await authorizedRequest(path + '/assignments/' + idPath(row.applicationId), {
        method: 'PATCH', body: { revision: schedule.revision, assignment: clear ? null : selection },
      });
      onUpdated(updated, clear ? 'Slot cleared.' : 'Assignment updated.');
    });
  }

  return <form className="stack" noValidate onSubmit={(event) => { event.preventDefault(); save(); }} aria-busy={action.pending}>
    <p>{row.applicantName} · {row.positionName}</p>
    <div className="form-grid">
      <Field name="slotId" label="Interview slot" as="select" required value={selection.slotId}
        error={errors['assignment.slotId']} disabled={action.pending} onChange={(event) => update('slotId', event.target.value)}>
        <option value="">Select a slot</option>
        {choices.map((slot) => <option key={slot.id} value={slot.id}>{slotLabel(slot)}</option>)}
      </Field>
      <Field name="interviewerId" label="Interviewer" as="select" required value={selection.interviewerId}
        error={errors['assignment.interviewerId']} disabled={action.pending || !selection.slotId}
        onChange={(event) => update('interviewerId', event.target.value)}>
        <option value="">Select an eligible interviewer</option>
        {interviewers.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </Field>
      <Field name="roomId" label="Interview room" as="select" required value={selection.roomId}
        error={errors['assignment.roomId']} disabled={action.pending} onChange={(event) => update('roomId', event.target.value)}>
        <option value="">Select a room</option>
        {rooms.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </Field>
    </div>
    {!choices.length && <p className="hint">The applicant has no offered availability inside the draft window.</p>}
    {!!selection.slotId && !interviewers.length && <p className="hint">No eligible interviewer is available for this slot.</p>}
    {!rooms.length && <p className="hint">No rooms are configured.</p>}
    <FormFeedback action={action} />
    <div className="actions">
      <button className="button" type="submit" disabled={action.pending}>Apply assignment</button>
      {row.assignment && <button className="button button-secondary" type="button" disabled={action.pending} onClick={() => save(true)}>Clear assignment</button>}
      <button className="text-link" type="button" disabled={action.pending} onClick={close}>Cancel</button>
      {action.error?.code === 'stale_schedule' && <button className="button button-secondary" type="button" onClick={reload}>Reload schedule</button>}
    </div>
  </form>;
}

function AssignmentPanel({ row, close, ...props }) {
  const { authorizedRequest } = useAuth();
  const resource = useResource(applicationApiPath(row.applicationId), authorizedRequest);
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'nearest' });
  }, []);
  return (
    <section className="form-section" aria-labelledby="assignment-heading">
      <h2 id="assignment-heading" ref={heading} tabIndex={-1}>{row.status === 'unassigned' ? 'Assign a slot to ' : 'Edit assignment for '}{row.applicationId}</h2>
      {resource.loading && <p role="status">Loading the applicant's availability…</p>}
      {resource.error && <div className="stack"><p className="form-error" role="alert">{resource.error.message}</p>
        <button className="button button-secondary" type="button" onClick={resource.retry}>Retry availability</button>
        <button className="text-link" type="button" onClick={close}>Close slot editor</button></div>}
      {resource.data && <AssignmentForm {...props} close={close} row={row} application={resource.data.application} />}
    </section>
  );
}

function Draft({ initial, setup, path, reload }) {
  const { authorizedRequest } = useAuth();
  const [schedule, setSchedule] = useState(initial);
  const [editId, setEditId] = useState(null);
  const [notice, setNotice] = useState('');
  const action = useFormAction();
  const root = executiveCampaignPath(schedule.campaignId);
  const row = schedule.rows.find(({ applicationId }) => applicationId === editId);
  const readOnly = schedule.state === 'confirmed';
  const hasDraft = schedule.state !== 'not_generated';

  function closeAssignment() {
    document.getElementById('assignment-control-' + idPath(editId))?.focus();
    setEditId(null);
  }

  function save() {
    action.run(async () => {
      const updated = await authorizedRequest(path + '/draft', { method: 'PUT', body: { revision: schedule.revision } });
      setSchedule(updated);
    }, 'Draft saved.');
  }

  return <div className="workflow">
    <PageHeading title="Interview scheduling" back={{ to: root + '/applications', label: 'Application review' }}
      actions={hasDraft && <Link className="button button-secondary" to={root + '/schedule/confirm'}>Review confirmation</Link>}>
      {readOnly ? 'Confirmed schedule · read only' : hasDraft ? 'Review draft assignments before confirming the schedule.'
        : 'Generate a draft to start assigning interviews to shortlisted candidates.'}
    </PageHeading>
    {hasDraft && <Counts schedule={schedule} />}
    {!readOnly && <GenerateForm schedule={schedule} setup={setup} setSchedule={setSchedule} path={path}
      onGenerate={() => { setEditId(null); setNotice(''); }} />}
    {!hasDraft && <div>
      <p className="hint">No shortlisted applications are scheduled in this view.</p>
      <Link className="text-link" to={root + '/schedule/confirm'}>Review confirmation</Link>
    </div>}
    {hasDraft && <section className="stack" aria-labelledby="schedule-rows">
      <div className="heading-row"><h2 id="schedule-rows">{readOnly ? 'Confirmed interviews' : 'Draft assignments'}</h2>
        <FileAction path={path + '.csv'} filename="interview-schedule.csv" label="Export schedule CSV" />
      </div>
      {(schedule.settings || schedule.confirmedAt) && <p>
        {schedule.settings.date} · {schedule.settings.startTime}–{schedule.settings.endTime} Vietnam time · {schedule.settings.durationMinutes} minute slots
      </p>}
      {schedule.state === 'draft' && <p>{schedule.savedRevision === schedule.revision ? 'Current revision saved.' : 'Changes are not saved to the draft.'}</p>}
      <ScheduleRows rows={schedule.rows} onEdit={schedule.state === 'draft' ? setEditId : undefined} />
    </section>}
    {row && !readOnly && <AssignmentPanel key={row.applicationId} row={row} setup={setup} schedule={schedule} path={path}
      close={closeAssignment} reload={reload} onUpdated={(updated, message) => {
        setSchedule(updated); closeAssignment(); setNotice(message);
      }} />}
    {notice && <p className="notice" role="status">{notice}</p>}
    {schedule.state === 'draft' && <>
      <FormFeedback action={action} />
      <div className="actions action-footer">
        <button className="button" type="button" disabled={action.pending} onClick={save}>{action.pending ? 'Saving…' : 'Save Changes'}</button>
        {action.error?.code === 'stale_schedule' && <button className="button button-secondary" type="button" onClick={reload}>Reload schedule</button>}
      </div>
    </>}
    {readOnly && <div><Link className="button" to={root + '/results'}>Continue to recruitment results</Link></div>}
  </div>;
}

function Confirm({ initial, path, reload }) {
  const { authorizedRequest } = useAuth();
  const [schedule, setSchedule] = useState(initial);
  const action = useFormAction();
  const root = executiveCampaignPath(schedule.campaignId);
  const blockers = action.error?.details?.blockers ?? schedule.blockers;
  const locked = schedule.state === 'confirmed';
  function confirm() {
    action.run(async () => {
      const updated = await authorizedRequest(path + '/confirm', { method: 'POST', body: { revision: schedule.revision } });
      setSchedule(updated);
    }, 'Interview schedule confirmed.');
  }
  return <div className="workflow">
    <PageHeading title="Schedule confirmation" back={{ to: root + '/schedule', label: 'Interview scheduling' }}>
      {locked ? 'Confirmed · read only' : 'Review readiness before confirming the interview schedule.'}
    </PageHeading>
    <section className="form-section">
      <h2>{locked ? 'Confirmed schedule' : 'Confirmation readiness'}</h2>
      {locked ? <p>Confirmed at {dateTime(schedule.confirmedAt)} Vietnam time. Applicants and assigned interviewers can now see their interview details.</p>
        : blockers.length ? <ul className="blocker-list">
          {blockers.map(({ code, applicationIds }) => <li key={code}>{blockerLabels[code] ?? code}
            {!!applicationIds.length && <> Affected applications: {applicationIds.join(', ')}.</>}</li>)}
        </ul> : <p>All requirements are met. Confirmation locks campaign, screening and schedule editing.</p>}
      {!locked && <div className="actions">
        <Link className="text-link" to={root}>Campaign editor</Link>
        <Link className="text-link" to={root + '/applications'}>Application review</Link>
      </div>}
      <FormFeedback action={action} />
      {schedule.state === 'draft' && <button className="button" type="button" disabled={action.pending} onClick={confirm}>
        {action.pending ? 'Checking…' : 'Confirm Schedule'}
      </button>}
      {action.error?.code === 'stale_schedule' && <button className="button button-secondary" type="button" onClick={reload}>Reload schedule</button>}
    </section>
    {schedule.state !== 'not_generated' && <Counts schedule={schedule} />}
    <section className="stack"><h2>Assignments</h2><ScheduleRows rows={schedule.rows} /></section>
  </div>;
}

export function Schedule({ confirmation = false }) {
  const { campaignId } = useParams();
  const { authorizedRequest } = useAuth();
  const root = campaignApiPath(campaignId);
  const path = root + '/schedule';
  const load = useCallback(async (schedulePath, options) => {
    const [schedule, setup] = await Promise.all([
      authorizedRequest(schedulePath, options),
      confirmation ? null : authorizedRequest(root + '/interview-setup', options),
    ]);
    return { schedule, setup };
  }, [authorizedRequest, confirmation, root]);
  const resource = useResource(path, load);
  return <ResourceState resource={resource} subject="schedule" missing={{
    title: 'Schedule unavailable', content: <p>Create the campaign before scheduling interviews.</p>,
  }}>
    {({ schedule, setup }) => confirmation ? <Confirm key={campaignId} initial={schedule} path={path} reload={resource.retry} />
      : <Draft key={campaignId} initial={schedule} setup={setup} path={path} reload={resource.retry} />}
  </ResourceState>;
}
