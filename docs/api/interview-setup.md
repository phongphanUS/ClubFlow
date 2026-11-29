# Interview setup and application slots

## Shared types

- A slot has `id`, `startsAt` and `endsAt`. Timestamps are in the campaign time zone. A slot begins and ends on the same local date and lasts exactly the configured duration.
- An option has `id` and `name`, both strings. Position, interviewer and room options contain the selectable resources and exclude private account information.
- A staffing entry has `interviewerId`, `positionIds` and `availableSlotIds`. All ID lists contain unique valid IDs.

`InterviewSetup` is an object with `campaignId`, `durationMinutes`, `slots`, `interviewers` (staffing entries), `roomIds`, `positionOptions`, `interviewerOptions`, `roomOptions` and `locked` (boolean).

## GET /api/campaigns/{campaignId}/interview-setup

Executive. Selects an existing campaign by ID. Returns 200 with InterviewSetup. A campaign with no saved setup has duration 20 and empty selections. Catalog options are still available. For a confirmed schedule, locked is true.

```http
GET /api/campaigns/CF-2026/interview-setup
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "durationMinutes": 20,
  "slots": [
    {"id":"S01","startsAt":"2026-11-10T09:00:00+07:00","endsAt":"2026-11-10T09:20:00+07:00"},
    {"id":"S02","startsAt":"2026-11-10T09:20:00+07:00","endsAt":"2026-11-10T09:40:00+07:00"}
  ],
  "interviewers": [
    {"interviewerId":"I01","positionIds":["P-CONTENT"],"availableSlotIds":["S01","S02"]},
    {"interviewerId":"I02","positionIds":["P-COMMS"],"availableSlotIds":["S01","S02"]}
  ],
  "roomIds": ["R01","R02"],
  "positionOptions": [{"id":"P-CONTENT","name":"Content"},{"id":"P-COMMS","name":"Communications"}],
  "interviewerOptions": [{"id":"I01","name":"Interviewer Content"},{"id":"I02","name":"Interviewer Communications"}],
  "roomOptions": [{"id":"R01","name":"Room 101"},{"id":"R02","name":"Room 102"}],
  "locked": false
}
```

## PUT /api/campaigns/{campaignId}/interview-setup

Executive. Replaces the saved setup atomically. All four JSON fields are required.

| Field | Type and limits |
| --- | --- |
| durationMinutes | Integer 15, 20 or 30. |
| slots | 0–240 slots sorted by local start time in the response. Each input needs startsAt and endsAt. Include id for an existing slot and omit it for a new slot. Slot periods cannot overlap. |
| interviewers | 0–50 entries, each with a unique existing interviewerId, 1–200 positionIds from the campaign, and 0–240 availableSlotIds from this submitted setup. |
| roomIds | 0–50 unique IDs from roomOptions. |

A new slot referenced by a staffing entry needs its server-assigned ID. Save the slots first, then save the full setup using the returned IDs. Existing slot IDs referenced by applications cannot be removed or changed in time. Return 400 for duration, references or field values that fail validation. Return 409 `slots_in_use` with `details.slotIds` for attempted removal or time changes of referenced slots, and 409 `campaign_locked` after confirmation. A changed setup replaces any working and saved schedule drafts with the not-generated state. A no-change save preserves them. Returns 200 with InterviewSetup.

```http
PUT /api/campaigns/CF-2026/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "durationMinutes": 20,
  "slots": [
    {"id":"S01","startsAt":"2026-11-10T09:00:00+07:00","endsAt":"2026-11-10T09:20:00+07:00"},
    {"id":"S02","startsAt":"2026-11-10T09:20:00+07:00","endsAt":"2026-11-10T09:40:00+07:00"}
  ],
  "interviewers": [
    {"interviewerId":"I01","positionIds":["P-CONTENT"],"availableSlotIds":["S01","S02"]},
    {"interviewerId":"I02","positionIds":["P-COMMS"],"availableSlotIds":["S01","S02"]}
  ],
  "roomIds": ["R01","R02"]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "durationMinutes": 20,
  "slots": [
    {"id":"S01","startsAt":"2026-11-10T09:00:00+07:00","endsAt":"2026-11-10T09:20:00+07:00"},
    {"id":"S02","startsAt":"2026-11-10T09:20:00+07:00","endsAt":"2026-11-10T09:40:00+07:00"}
  ],
  "interviewers": [
    {"interviewerId":"I01","positionIds":["P-CONTENT"],"availableSlotIds":["S01","S02"]},
    {"interviewerId":"I02","positionIds":["P-COMMS"],"availableSlotIds":["S01","S02"]}
  ],
  "roomIds": ["R01","R02"],
  "positionOptions": [{"id":"P-CONTENT","name":"Content"},{"id":"P-COMMS","name":"Communications"}],
  "interviewerOptions": [{"id":"I01","name":"Interviewer Content"},{"id":"I02","name":"Interviewer Communications"}],
  "roomOptions": [{"id":"R01","name":"Room 101"},{"id":"R02","name":"Room 102"}],
  "locked": false
}
```

## GET /api/campaigns/{campaignId}/application-slots

Applicant. Only a published campaign is visible. Returns 200 with `{campaignId,durationMinutes,items}`. Items is the sorted array of slots available for application selection. Room and interviewer details are excluded. A closed published campaign can still be read. A draft or missing campaign returns 404.

```http
GET /api/campaigns/CF-2026/application-slots
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "durationMinutes": 20,
  "items": [
    {"id":"S01","startsAt":"2026-11-10T09:00:00+07:00","endsAt":"2026-11-10T09:20:00+07:00"},
    {"id":"S02","startsAt":"2026-11-10T09:20:00+07:00","endsAt":"2026-11-10T09:40:00+07:00"}
  ]
}
```

## Changes

- 2026-11-29 — Defined the initial PA3 contract.
