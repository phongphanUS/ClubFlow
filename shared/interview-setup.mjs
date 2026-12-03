import { ApiError, Fields, isId } from './validation.mjs';
import { normalizedInstant } from './campaigns.mjs';

const durations = [15, 20, 30];
const compareId = (a, b) => a < b ? -1 : a === b ? 0 : 1;

export function validateSetup(body, { previousSlots, nextSlotId, positionIds, interviewerIds, availableRooms, usedSlotIds }) {
  const fields = new Fields();
  const input = fields.object(body, ['durationMinutes', 'slots', 'interviewers', 'roomIds']);
  const durationMinutes = fields.choice(input.durationMinutes, 'durationMinutes', durations);
  const oldSlots = new Map(previousSlots.map((slot) => [slot.id, slot]));
  const usedIds = new Set();
  let nextSlot = nextSlotId;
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
  const positions = new Set(positionIds);
  const interviewersAvailable = new Set(interviewerIds);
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
  const roomIds = [...fields.ids(input.roomIds, 'roomIds', 0, 50, new Set(availableRooms))].sort(compareId);
  fields.check();
  const cleanSlots = slots.map(({ key, ...slot }) => slot);
  const submitted = new Map(cleanSlots.map((slot) => [slot.id, slot]));
  const changedUsed = [...new Set(usedSlotIds)].filter((id) => {
    const old = oldSlots.get(id);
    const replacement = submitted.get(id);
    return old?.startsAt !== replacement?.startsAt || old?.endsAt !== replacement?.endsAt;
  }).sort(compareId);
  if (changedUsed.length) throw new ApiError(409, 'slots_in_use', 'An application uses one or more changed slots.', {}, { slotIds: changedUsed });
  const setup = { durationMinutes, slots: cleanSlots, interviewers, roomIds };
  return { setup, nextSlot };
}
