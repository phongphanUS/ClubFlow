import { conflict, json } from './http.mjs';
import { CAMPAIGN_ID, applicationState, blank, campaignInput, verifyReferences } from '../shared/campaigns.mjs';
import { checkUnlocked, resourceCampaign, same } from './state.mjs';

function campaignView(state, { status, ...campaign }, executive = false) {
  const visible = { ...campaign, applicationState: applicationState(state, { ...campaign, status }) };
  return executive ? { ...visible, status, locked: Boolean(state.schedule.confirmedAt) } : visible;
}

export function publicCampaign({ state }) {
  const campaign = state.campaign;
  return json({ campaign: campaign?.status === 'published' ? campaignView(state, campaign) : null });
}

export function listCampaigns({ state }) {
  return json({ items: state.campaign ? [campaignView(state, state.campaign, true)] : [] });
}

export function getCampaign({ state, params }) {
  return json({ campaign: campaignView(state, resourceCampaign(state, params.campaignId), true) });
}

export function createCampaign({ state, body }) {
  checkUnlocked(state);
  const { input, next } = campaignInput(state, body);
  if (state.campaign) conflict('campaign_exists', 'There is already a campaign.', { campaignId: state.campaign.id });
  state.ids = next;
  state.campaign = { id: CAMPAIGN_ID, ...input, publishedAt: null, closedAt: null, status: 'draft' };
  return json({ campaign: campaignView(state, state.campaign, true) }, 201, {
    Location: '/api/campaigns/' + state.campaign.id,
  });
}

export function updateCampaign({ state, params, body }, publish = false) {
  const previous = resourceCampaign(state, params.campaignId);
  checkUnlocked(state);
  const { input, next } = campaignInput(state, body, previous, publish ? 'publish' : 'patch');
  verifyReferences(state, previous, input.departments);
  if (publish && previous.status === 'published') {
    const current = Object.fromEntries(Object.keys(blank).map((key) => [key, previous[key]]));
    if (!same(current, input)) conflict('campaign_already_published', 'Use Save Changes to update a published campaign.');
    return json({ campaign: campaignView(state, previous, true) });
  }
  state.ids = next;
  state.campaign = {
    ...previous,
    ...input,
    ...(publish ? { publishedAt: state.now, status: 'published' } : {}),
  };
  return json({ campaign: campaignView(state, state.campaign, true) });
}

export function closeCampaign({ state, params }) {
  const campaign = resourceCampaign(state, params.campaignId);
  checkUnlocked(state);
  const phase = applicationState(state, campaign);
  if (phase === 'not_open') conflict('campaign_not_open', 'Applications are not open.');
  if (phase === 'open') campaign.closedAt = state.now;
  return json({ campaign: campaignView(state, campaign, true) });
}
