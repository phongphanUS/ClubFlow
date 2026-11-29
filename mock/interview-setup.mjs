import { Fields, conflict, isId, json } from './http.mjs';
import { DURATIONS, checkUnlocked, compareId, interviewerOptions, normalizedInstant, option, publishedCampaign, resourceCampaign, same } from './state.mjs';

function positionOptions(campaign) {
  return campaign.departments.flatMap(({ positions }) => positions.map(option));
}

function setupView(state, campaign) {
  return {
    campaignId: campaign.id,
    ...state.setup,
    positionOptions: positionOptions(campaign),
    interviewerOptions: interviewerOptions(state),
    roomOptions: state.rooms.map(option),
    locked: Boolean(state.schedule.confirmedAt),
  };
}

export function readSetup({ state, params }) {
  return json(setupView(state, resourceCampaign(state, params.campaignId)));
}

export function applicationSlots({ state, params }) {
  const campaign = publishedCampaign(state, params.campaignId);
  return json({ campaignId: campaign.id, durationMinutes: state.setup.durationMinutes, items: state.setup.slots });
}

export function writeSetup({ state, params, body }) {
  const campaign = resourceCampaign(state, params.campaignId);
  checkUnlocked(state);
  const fields = new Fields();
  const input = fields.object(body, ['durationMinutes', 'slots', 'interviewers', 'roomIds']);
  const durationMinutes = fields.choice(input.durationMinutes, 'durationMinutes', DURATIONS);
  const oldSlots = new Map(state.setup.slots.map((slot) => [slot.id, slot]));
  const usedIds = new Set();
  let nextSlot = state.ids.slot;
  const slots = fields.array(input.slots, 'slots', 0, 240).map((value, i) => {
    const key = 'slots.' + i;
    const entry = fields.object(value, ['id', 'startsAt', 'endsAt'], key);
    const id = Object.hasOwn(entry, 'id') ? entry.id : 'S' + String(nextSlot++).padStart(2, '0');
    if (!isId(id) || usedIds.has(id) || (Object.hasOwn(entry, 'id') && !oldSlots.has(id))) {
      fields.add(key + '.id', 'Use an existing slot ID once, or omit it for a new slot.');
    }
    usedIds.add(id);
    const startsAt = normalizedInstant(entry.startsAt);
    const endsAt = normalizedInstant(entry.endsAt);
    if (!startsAt) fields.add(key + '.startsAt', 'Enter a start time with an explicit offset.');
    if (!endsAt || (startsAt && (startsAt.slice(0, 10) !== endsAt.slice(0, 10) ||
      Date.parse(endsAt) - Date.parse(startsAt) !== durationMinutes * 60000))) {
      fields.add(key + '.endsAt', 'End in the same local day, one slot duration after the start.');
    }
    return { id, startsAt, endsAt, key };
  }).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  for (let i = 1; i < slots.length; i++) {
    if (Date.parse(slots[i].startsAt) < Date.parse(slots[i - 1].endsAt)) {
      fields.add(slots[i].key + '.startsAt', 'Club slots cannot overlap.');
    }
  }
  const positions = new Set(positionOptions(campaign).map(({ id }) => id));
  const interviewersAvailable = new Set(interviewerOptions(state).map(({ id }) => id));
  const knownSlotIds = new Set(slots.map(({ id }) => id).filter((id) => oldSlots.has(id)));
  const selectedInterviewers = new Set();
  const interviewers = fields.array(input.interviewers, 'interviewers', 0, 50).map((value, i) => {
    const key = 'interviewers.' + i;
    const staff = fields.object(value, ['interviewerId', 'positionIds', 'availableSlotIds'], key);
    if (!interviewersAvailable.has(staff.interviewerId) || selectedInterviewers.has(staff.interviewerId)) {
      fields.add(key + '.interviewerId', 'Select an available interviewer once.');
    }
    selectedInterviewers.add(staff.interviewerId);
    return {
      interviewerId: staff.interviewerId,
      positionIds: [...fields.ids(staff.positionIds, key + '.positionIds', 1, 200, positions)].sort(compareId),
      availableSlotIds: [...fields.ids(staff.availableSlotIds, key + '.availableSlotIds', 0, 240, knownSlotIds)].sort(compareId),
    };
  }).sort((a, b) => compareId(a.interviewerId, b.interviewerId));
  const roomIds = [...fields.ids(input.roomIds, 'roomIds', 0, 50, new Set(state.rooms.map(({ id }) => id)))].sort(compareId);
  fields.check();
  const cleanSlots = slots.map(({ key, ...slot }) => slot);
  const submitted = new Map(cleanSlots.map((slot) => [slot.id, slot]));
  const used = new Set(state.applications.flatMap(({ availabilitySlotIds }) => availabilitySlotIds));
  const changedUsed = [...used].filter((id) => !same(oldSlots.get(id), submitted.get(id))).sort(compareId);
  if (changedUsed.length) conflict('slots_in_use', 'An application uses one or more changed slots.', { slotIds: changedUsed });
  const setup = { durationMinutes, slots: cleanSlots, interviewers, roomIds };
  if (!same(setup, state.setup)) {
    state.setup = setup;
    state.ids.slot = nextSlot;
    state.schedule = {
      revision: state.schedule.revision + 1,
      savedRevision: null,
      settings: null,
      assignments: new Map(),
      confirmedAt: null,
    };
  }
  return json(setupView(state, campaign));
}
