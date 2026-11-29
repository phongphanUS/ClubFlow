import { useState } from 'react';
import { useParams } from 'react-router';
import { useAuth } from './auth.jsx';
import { Choices, Field, FormFeedback, formIssue, useFormAction } from './forms.jsx';
import { PageHeading, ResourceState, SectionLinks } from './ui.jsx';
import { useResource } from './useResource.js';
import { addMinutes, campaignApiPath, executiveCampaignPath, localDateTime, timestamp } from './workflow.js';

function editable(setup) {
  return {
    durationMinutes: setup.durationMinutes, roomIds: setup.roomIds, staff: setup.interviewers,
    slots: setup.slots.map(({ id, startsAt }) => ({ id, key: id, start: localDateTime(startsAt) })),
  };
}

function SetupForm({ initial, path }) {
  const { authorizedRequest } = useAuth();
  const [setup, setSetup] = useState(initial);
  const [form, setForm] = useState(() => editable(initial));
  const action = useFormAction();
  const errors = action.error?.fields ?? {};
  const slotsById = form.slots.filter(({ id, start }) => id && start)
    .map(({ id, start }) => ({ id, name: start.replace('T', ' ') }));
  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    action.clearField(key);
  };

  function changeStaff(id, key, value) {
    setForm((current) => {
      const original = current.staff.find(({ interviewerId }) => interviewerId === id);
      const next = { positionIds: [], availableSlotIds: [], ...original, interviewerId: id, [key]: value };
      return { ...current, staff: [...current.staff.filter(({ interviewerId }) => interviewerId !== id), next] };
    });
  }

  function removeSlot(slot) {
    setForm((current) => ({
      ...current, slots: current.slots.filter(({ key }) => key !== slot.key),
      staff: current.staff.map((entry) => ({
        ...entry, availableSlotIds: entry.availableSlotIds.filter((id) => id !== slot.id),
      })),
    }));
  }

  function submit(event) {
    event.preventDefault();
    action.run(async () => {
      const fields = {};
      const validIds = new Set(slotsById.map(({ id }) => id));
      const slots = form.slots.map(({ id, start }, index) => {
        const end = addMinutes(start, form.durationMinutes);
        if (!start) fields['slots.' + index + '.startsAt'] = 'Choose a start date and time.';
        else if (start.slice(0, 10) !== end.slice(0, 10)) fields['slots.' + index + '.startsAt'] = 'The slot must end on the same date.';
        return { ...(id && { id }), startsAt: timestamp(start), endsAt: timestamp(end) };
      });
      const ordered = slots.filter(({ startsAt }) => startsAt).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
      if (ordered.some((slot, index) => index > 0 && slot.startsAt < ordered[index - 1].endsAt)) {
        fields.slots = 'Slots cannot overlap.';
      }
      const interviewers = [];
      for (const { interviewerId, positionIds, availableSlotIds } of form.staff) {
        if (!positionIds.length && availableSlotIds.length) fields[interviewerId] = 'Choose at least one position for this interviewer.';
        if (positionIds.length) interviewers.push({
          interviewerId, positionIds, availableSlotIds: availableSlotIds.filter((id) => validIds.has(id)),
        });
      }
      if (Object.keys(fields).length) throw formIssue(fields);
      const saved = await authorizedRequest(path, {
        method: 'PUT', body: { durationMinutes: form.durationMinutes, slots, interviewers, roomIds: form.roomIds },
      });
      setSetup(saved);
      setForm(editable(saved));
    }, 'Interview setup saved.');
  }

  return (
    <div className="workflow">
      <PageHeading title="Interview setup" back={{ to: executiveCampaignPath(initial.campaignId), label: 'Campaign editor' }}>
        {setup.locked ? 'Read only after schedule confirmation.' : 'Configure slots, eligible interviewers and rooms in Vietnam time.'}
      </PageHeading>
      <SectionLinks sections={[
        ['setup-slots', 'Time slots'], ['setup-interviewers', 'Interviewers'], ['setup-rooms', 'Rooms'],
        ...(!setup.locked ? [['setup-actions', 'Save setup']] : []),
      ]} />
      <form className="stack editor-form" onSubmit={submit} noValidate aria-busy={action.pending}>
        <fieldset id="setup-slots" tabIndex={-1} className="form-section" disabled={setup.locked || action.pending}>
          <legend>Interview time slots</legend>
          <Field as="select" label="Slot duration" name="durationMinutes" value={form.durationMinutes} error={errors.durationMinutes}
            onChange={(event) => set('durationMinutes', Number(event.target.value))}>
            {[15, 20, 30].map((minutes) => <option value={minutes} key={minutes}>{minutes} minutes</option>)}
          </Field>
          {errors.slots && <p className="field-error">{errors.slots}</p>}
          {!form.slots.length && <p className="hint">No interview slots have been added.</p>}
          {form.slots.map((slot, index) => {
            const key = 'slots.' + index + '.startsAt';
            const end = addMinutes(slot.start, form.durationMinutes);
            return (
              <div className="form-row form-grid" key={slot.key}>
                <Field label={'Slot ' + (index + 1) + ' starts'} name={key} type="datetime-local" value={slot.start}
                  hint={end ? 'Ends ' + end.replace('T', ' ') : undefined}
                  error={errors[key] ?? errors['slots.' + index + '.endsAt']}
                  onChange={(event) => set('slots', form.slots.map((row) => row.key === slot.key
                    ? { ...row, start: event.target.value } : row))} />
                <button className="text-link" type="button" onClick={() => removeSlot(slot)}>Remove slot {index + 1}</button>
              </div>
            );
          })}
          <button className="button button-secondary" type="button" disabled={form.slots.length >= 240}
            onClick={() => set('slots', [...form.slots, { key: crypto.randomUUID(), start: '' }])}>Add slot</button>
          {form.slots.some(({ id }) => !id) && <p className="hint">Save new slots before selecting them for interviewers.</p>}
        </fieldset>
        <fieldset id="setup-interviewers" tabIndex={-1} className="form-section" disabled={setup.locked || action.pending}>
          <legend>Interviewers</legend>
          {errors.interviewers && <p className="field-error">{errors.interviewers}</p>}
          {!setup.interviewerOptions.length && <p className="hint">No interviewers are available.</p>}
          {setup.interviewerOptions.map(({ id, name }) => {
            const entry = form.staff.find(({ interviewerId }) => interviewerId === id);
            const rowIndex = form.staff.indexOf(entry);
            const fieldKey = 'interviewers.' + rowIndex;
            return (
              <section key={id} className="form-row stack" aria-label={name}>
                <h2>{name}</h2>
                <Choices legend="Eligible positions" name={id + '-positions'} options={setup.positionOptions}
                  value={entry?.positionIds ?? []} error={errors[id] ?? errors[fieldKey + '.positionIds']}
                  onChange={(value) => changeStaff(id, 'positionIds', value)} />
                <Choices legend="Available slots" name={id + '-slots'} options={slotsById}
                  value={entry?.availableSlotIds ?? []} error={errors[fieldKey + '.availableSlotIds']}
                  onChange={(value) => changeStaff(id, 'availableSlotIds', value)} empty="Save slots to make them available here." />
              </section>
            );
          })}
        </fieldset>
        <fieldset id="setup-rooms" tabIndex={-1} className="form-section" disabled={setup.locked || action.pending}>
          <legend>Rooms</legend>
          <Choices legend="Selected rooms" name="roomIds" options={setup.roomOptions} value={form.roomIds}
            onChange={(value) => set('roomIds', value)} error={errors.roomIds} />
        </fieldset>
        <FormFeedback action={action} />
        {!setup.locked && <div className="action-footer" id="setup-actions" tabIndex={-1}>
          <button className="button" type="submit" disabled={action.pending}>
          {action.pending ? 'Saving…' : 'Save interview setup'}
        </button></div>}
      </form>
    </div>
  );
}

export function InterviewSetup() {
  const { campaignId } = useParams();
  const { authorizedRequest } = useAuth();
  const path = campaignApiPath(campaignId) + '/interview-setup';
  const resource = useResource(path, authorizedRequest);
  return (
    <ResourceState resource={resource} subject="interview setup" missing={{
      title: 'Interview setup unavailable', content: <p>Create the campaign before configuring its interviews.</p>,
    }}>
      {(setup) => <SetupForm key={setup.campaignId} initial={setup} path={path} />}
    </ResourceState>
  );
}
