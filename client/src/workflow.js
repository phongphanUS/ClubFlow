export const idPath = encodeURIComponent;
export const campaignApiPath = (id) => '/api/campaigns/' + idPath(id);
export const executiveCampaignPath = (id) => '/executive/campaigns/' + idPath(id);
export const applicationApiPath = (id) => '/api/applications/' + idPath(id);
export const ownApplicationPath = (id) => '/applicant/applications/' + idPath(id);

export const campaignPhases = {
  open: 'Applications open',
  not_open: 'Applications not yet open',
  closed: 'Applications closed',
};

export const screeningLabels = {
  submitted: 'Submitted',
  shortlisted: 'Shortlisted',
  rejected: 'Rejected',
};

export const resultLabels = { pass: 'Pass', fail: 'Fail' };

const zone = 'Asia/Ho_Chi_Minh';
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: zone,
  year: 'numeric', month: 'short', day: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const localClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: zone,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function dateTime(value) {
  return clock.format(new Date(value));
}

export function localDateTime(value) {
  return value ? localClock.format(new Date(value)).replace(' ', 'T') : '';
}

export function timestamp(value) {
  return value ? value + ':00+07:00' : null;
}

export function addMinutes(local, minutes) {
  const instant = new Date(Date.parse(timestamp(local)) + minutes * 60000);
  return Number.isFinite(instant.getTime()) ? localDateTime(instant) : '';
}

export function slotLabel(slot) {
  return dateTime(slot.startsAt) + '–' + localDateTime(slot.endsAt).slice(11);
}
