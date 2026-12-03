import { json } from './http.mjs';
import { validateSetup } from '../shared/interview-setup.mjs';
import { checkUnlocked, interviewerOptions, option, publishedCampaign, resourceCampaign, same } from './state.mjs';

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
  const { setup, nextSlot } = validateSetup(body, {
    previousSlots: state.setup.slots,
    nextSlotId: state.ids.slot,
    positionIds: positionOptions(campaign).map(({ id }) => id),
    interviewerIds: interviewerOptions(state).map(({ id }) => id),
    availableRooms: state.rooms.map(({ id }) => id),
    usedSlotIds: state.applications.flatMap(({ availabilitySlotIds }) => availabilitySlotIds),
  });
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
