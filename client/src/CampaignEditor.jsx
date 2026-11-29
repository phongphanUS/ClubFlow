import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from './auth.jsx';
import { CampaignDetails } from './Campaign.jsx';
import { Field, FormFeedback, formIssue, useFormAction } from './forms.jsx';
import { PageHeading, ResourceState, SectionLinks } from './ui.jsx';
import { useResource } from './useResource.js';
import { campaignApiPath, campaignPhases, executiveCampaignPath, localDateTime, timestamp } from './workflow.js';

const campaignFields = [
  ['name', 'Campaign name', 120], ['clubName', 'Club name', 120],
  ['description', 'Description', 4000], ['instructions', 'How to apply', 4000],
];
const positionFields = [
  ['name', 'Position name', 100], ['description', 'Position description', 2000],
  ['requirements', 'Requirements', 2000],
];
const newDepartment = () => ({ key: crypto.randomUUID(), name: '', positions: [] });
const newPosition = () => ({ key: crypto.randomUUID(), name: '', quota: '', description: '', requirements: '' });
const back = { to: '/executive', label: 'Executive workspace' };

function editValues(campaign) {
  return {
    name: campaign?.name ?? '', clubName: campaign?.clubName ?? '',
    description: campaign?.description ?? '', instructions: campaign?.instructions ?? '',
    opensAt: localDateTime(campaign?.opensAt), closesAt: localDateTime(campaign?.closesAt),
    departments: (campaign?.departments ?? []).map((department) => ({
      ...department, key: department.id, positions: department.positions.map((position) => ({
        ...position, key: position.id, quota: String(position.quota ?? ''),
      })),
    })),
  };
}

function payload(form) {
  return {
    ...Object.fromEntries(campaignFields.map(([key]) => [key, form[key].trim()])),
    opensAt: timestamp(form.opensAt), closesAt: timestamp(form.closesAt), timeZone: 'Asia/Ho_Chi_Minh',
    departments: form.departments.map(({ id, name, positions }) => ({
      ...(id && { id }), name: name.trim(),
      positions: positions.map(({ id, name, quota, description, requirements }) => ({
        ...(id && { id }), name: name.trim(), quota: quota === '' ? null : Number(quota),
        description: description.trim(), requirements: requirements.trim(),
      })),
    })),
  };
}

function validate(form, publishing) {
  const issues = {};
  if (publishing) {
    for (const [key, label] of campaignFields) if (!form[key].trim()) issues[key] = 'Enter ' + label.toLowerCase() + '.';
    if (!form.opensAt) issues.opensAt = 'Choose an opening date and time.';
    if (!form.closesAt) issues.closesAt = 'Choose a closing date and time.';
    if (!form.departments.length) issues.departments = 'Add a department.';
  }
  if (form.opensAt && form.closesAt && form.closesAt <= form.opensAt) issues.closesAt = 'Closing must be after opening.';
  form.departments.forEach((department, index) => {
    const prefix = 'departments.' + index;
    if (publishing && !department.name.trim()) issues[prefix + '.name'] = 'Enter a department name.';
    if (publishing && !department.positions.length) issues[prefix + '.positions'] = 'Add a position to this department.';
    department.positions.forEach((position, positionIndex) => {
      const row = prefix + '.positions.' + positionIndex + '.';
      if (publishing) for (const [key, label] of positionFields) {
        if (!position[key].trim()) issues[row + key] = 'Enter ' + label.toLowerCase() + '.';
      }
      if (position.quota === '' ? publishing : !/^(?:[1-9][0-9]?|100)$/.test(position.quota)) {
        issues[row + 'quota'] = 'Enter a whole number from 1 to 100.';
      }
    });
  });
  return issues;
}

function CampaignForm({ initial }) {
  const { authorizedRequest } = useAuth();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(initial);
  const [form, setForm] = useState(() => editValues(initial));
  const [preview, setPreview] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [pendingKind, setPendingKind] = useState('');
  const action = useFormAction();
  const locked = Boolean(campaign?.locked);
  const published = campaign?.status === 'published';
  const path = campaign && campaignApiPath(campaign.id);
  const errors = action.error?.fields ?? {};
  const fieldError = (key) => errors[key] ?? errors[key.replace(/\.(\d+)(?=\.|$)/g, '[$1]')];

  function edit(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
    action.clearField(key);
  }
  function replaceDepartment(index, change) {
    setForm((current) => ({
      ...current, departments: current.departments
        .map((department, row) => row === index ? change(department) : department).filter(Boolean),
    }));
  }
  function replacePosition(departmentIndex, positionIndex, change) {
    replaceDepartment(departmentIndex, (department) => ({
      ...department, positions: department.positions
        .map((position, index) => index === positionIndex ? change(position) : position).filter(Boolean),
    }));
  }

  function save(kind) {
    setPendingKind(kind);
    action.run(async () => {
      if (kind === 'close') {
        const { campaign: updated } = await authorizedRequest(path + '/close', { method: 'POST' });
        setCampaign(updated);
        setConfirmClose(false);
        return;
      }
      const validation = validate(form, published || kind === 'publish');
      if (Object.keys(validation).length) throw formIssue(validation);
      const method = campaign && kind === 'save' ? 'PATCH' : 'POST';
      const url = kind === 'publish' ? path + '/publish' : path ?? '/api/campaigns';
      const { campaign: updated } = await authorizedRequest(url, { method, body: payload(form) });
      if (!campaign) {
        navigate(executiveCampaignPath(updated.id), { replace: true });
        return;
      }
      setCampaign(updated);
      setForm(editValues(updated));
    }, kind === 'publish' ? 'Campaign published.' : kind === 'close' ? 'Applications closed.' : published ? 'Campaign saved.' : 'Draft saved.');
  }

  if (preview) {
    const draft = payload(form);
    return (
      <div className="stack">
        <div className="preview-banner">
          <p>Campaign preview. Changes are visible here before you save.</p>
          <button className="button button-secondary" type="button" onClick={() => setPreview(false)}>Back to editor</button>
        </div>
        <CampaignDetails campaign={{
          ...draft, name: draft.name || 'Untitled campaign',
          departments: draft.departments.map((department, index) => ({
            ...department, id: department.id ?? 'preview-' + index,
            name: department.name || 'Untitled department',
            positions: department.positions.map((position, row) => ({
              ...position, id: position.id ?? 'preview-' + row, name: position.name || 'Untitled position',
            })),
          })),
          applicationState: campaign?.applicationState ?? 'not_open', closedAt: campaign?.closedAt,
        }} preview />
      </div>
    );
  }

  return (
    <div className="workflow">
      <PageHeading title={campaign ? 'Campaign editor' : 'New campaign'} back={back}
        actions={<button className="button button-secondary" type="button" onClick={() => setPreview(true)}>Preview campaign</button>}>
        {campaign ? (locked ? 'Locked after schedule confirmation.' : published ? campaignPhases[campaign.applicationState] : 'Draft campaign') : 'Save the draft before publishing.'}
      </PageHeading>
      <SectionLinks sections={[
        ['campaign-details', 'Details'], ['campaign-positions', 'Departments and positions'],
        ...(!locked ? [['campaign-actions', campaign && !published ? 'Save and publish' : 'Save']] : []),
      ]} />
      <form className="stack editor-form" noValidate onSubmit={(event) => { event.preventDefault(); save('save'); }} aria-busy={action.pending}>
        <fieldset id="campaign-details" tabIndex={-1} className="form-section" disabled={locked || action.pending}>
          <legend>Campaign details</legend>
          <div className="form-grid campaign-fields">
            {campaignFields.slice(0, 2).map(([key, label, maxLength]) => (
              <Field key={key} label={label} name={key} error={fieldError(key)} maxLength={maxLength} value={form[key]}
                onChange={(event) => edit(key, event.target.value)} />
            ))}
            <Field label="Opens at (Vietnam time)" name="opensAt" type="datetime-local" value={form.opensAt}
              error={fieldError('opensAt')} onChange={(event) => edit('opensAt', event.target.value)} />
            <Field label="Closes at (Vietnam time)" name="closesAt" type="datetime-local" value={form.closesAt}
              error={fieldError('closesAt')} onChange={(event) => edit('closesAt', event.target.value)} />
            {campaignFields.slice(2).map(([key, label, maxLength]) => (
              <Field key={key} label={label} name={key} error={fieldError(key)} maxLength={maxLength} value={form[key]}
                as="textarea" onChange={(event) => edit(key, event.target.value)} />
            ))}
          </div>
        </fieldset>
        <fieldset id="campaign-positions" tabIndex={-1} className="form-section" disabled={locked || action.pending}>
          <legend>Departments and positions</legend>
          {fieldError('departments') && <p className="field-error">{fieldError('departments')}</p>}
          {!form.departments.length && <p className="hint">No departments have been added.</p>}
          {form.departments.map((department, index) => {
            const departmentPath = 'departments.' + index;
            return (
              <fieldset className="form-row stack" key={department.key}>
                <legend>Department {index + 1}</legend>
                <Field label="Department name" name={departmentPath + '.name'} maxLength={100} value={department.name}
                  error={fieldError(departmentPath + '.name')} onChange={(event) => replaceDepartment(index, (row) => ({ ...row, name: event.target.value }))} />
                {fieldError(departmentPath + '.positions') && <p className="field-error">{fieldError(departmentPath + '.positions')}</p>}
                {department.positions.map((position, positionIndex) => {
                  const prefix = departmentPath + '.positions.' + positionIndex + '.';
                  return (
                    <fieldset className="form-row form-grid position-fields" key={position.key}>
                      <legend>Position {positionIndex + 1}</legend>
                      {[positionFields[0], ['quota', 'Quota'], ...positionFields.slice(1)].map(([key, label, maxLength]) => (
                        <Field key={key} label={label} name={prefix + key} value={position[key]} maxLength={maxLength}
                          error={fieldError(prefix + key)} as={maxLength > 100 ? 'textarea' : 'input'} inputMode={key === 'quota' ? 'numeric' : undefined}
                          onChange={(event) => replacePosition(index, positionIndex, (row) => ({ ...row, [key]: event.target.value }))} />
                      ))}
                      <button className="text-link" type="button" onClick={() => replacePosition(index, positionIndex, () => null)}>Remove position {positionIndex + 1}</button>
                    </fieldset>
                  );
                })}
                <div className="actions">
                  <button className="button button-secondary" type="button" disabled={department.positions.length >= 30}
                    onClick={() => replaceDepartment(index, (row) => ({ ...row, positions: [...row.positions, newPosition()] }))}>Add position</button>
                  <button className="text-link" type="button" onClick={() => replaceDepartment(index, () => null)}>Remove department {index + 1}</button>
                </div>
              </fieldset>
            );
          })}
          <button className="button button-secondary" type="button" disabled={form.departments.length >= 20}
            onClick={() => edit('departments', [...form.departments, newDepartment()])}>Add department</button>
        </fieldset>
        <div id="campaign-actions" className="stack" tabIndex={-1}>
          <FormFeedback action={action} />
          {action.error?.code === 'campaign_exists' && action.error.details?.campaignId && (
            <div><Link className="text-link" to={executiveCampaignPath(action.error.details.campaignId)}>Open existing campaign</Link></div>
          )}
          {!locked && <div className="actions action-footer">
            <button className={'button' + (campaign && !published ? ' button-secondary' : '')}
              type="submit" disabled={action.pending}>{action.pending && pendingKind === 'save' ? 'Saving…' : published ? 'Save changes' : 'Save draft'}</button>
            {campaign && !published && <button className="button" type="button"
              disabled={action.pending} onClick={() => save('publish')}>{action.pending && pendingKind === 'publish' ? 'Publishing…' : 'Publish campaign'}</button>}
            {campaign?.applicationState === 'open' && <button className="button button-secondary" type="button" disabled={action.pending}
              onClick={() => setConfirmClose((current) => !current)}>Close applications</button>}
          </div>}
          {confirmClose && !locked && <div className="notice stack">
            <p>Closing stops new applications immediately.</p>
            <div className="actions">
              <button className="button" type="button" disabled={action.pending} onClick={() => save('close')}>Confirm close</button>
              <button className="text-link" type="button" disabled={action.pending} onClick={() => setConfirmClose(false)}>Cancel</button>
            </div>
          </div>}
        </div>
      </form>
      {campaign && <div className="actions"><Link className="text-link" to={executiveCampaignPath(campaign.id) + '/interview-setup'}>Interview setup</Link>
        {published && <Link className="text-link" to="/">View public campaign</Link>}</div>}
    </div>
  );
}

export function NewCampaign() {
  return <CampaignForm initial={null} />;
}

export function CampaignEditor() {
  const { campaignId } = useParams();
  const { authorizedRequest } = useAuth();
  const resource = useResource(campaignApiPath(campaignId), authorizedRequest);
  return (
    <ResourceState resource={resource} subject="campaign" missing={{
      title: 'Campaign unavailable',
      content: <><p>Create the campaign before editing it.</p><Link className="button" to="/executive/campaigns/new">New campaign</Link></>,
    }}>
      {({ campaign }) => <CampaignForm key={campaign.id} initial={campaign} />}
    </ResourceState>
  );
}
