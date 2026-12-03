# Draft scheduling and confirmation

## Response types and lifecycle

Every successful scheduling state response is a Schedule object.

| Field | Exact shape |
| --- | --- |
| campaignId, state | Campaign ID and `not_generated`, `draft` or `confirmed`. |
| revision, savedRevision | Nonnegative integer revision, starting at 0, and saved draft revision (integer or null). |
| settings | Object with `date` (local date), `startTime`, `endTime` (local times) and `durationMinutes` (integer), or null. |
| rows | ScheduleRow array sorted by application ID ascending. |
| counts | Integers `proposed`, `unassigned`, `conflict` and `confirmed`, computed from rows. |
| blockers | Ordered blocker objects with string `code` and `applicationIds` array in ascending ID order. |
| confirmedAt | Instant or null. |

Each ScheduleRow has `applicationId`, `applicantName`, `positionId`, `positionName`, `status` (one of the four count keys), `assignment` (object or null), `reason` (object or null) and `conflicts` (array). Assignment fields are `slotId`, `startsAt`, `endsAt`, `interviewerId`, `interviewerName`, `roomId`, `roomName` and `interviewId` (null until confirmation). Reason exists on unassigned rows and has string `code` and `message`. Use `no_eligible_slot` when automatic generation cannot place it and `manually_unassigned` when cleared. A conflict entry has `type` (applicant, interviewer or room) and the other `applicationId`. Sort conflicts by type in that order and then application ID.

When unconfirmed, include every applicable blocker in this order: `applications_open` if the campaign has not reached its effective closing time, `screening_incomplete` with every submitted application ID, `schedule_not_generated` if no working draft exists, `unassigned` with each unassigned application ID, and `conflict` with each conflicting application ID. Use an empty ID list for campaign-level blockers. With a working draft, every current shortlist must have one row. If a shortlist is added after generation, add it as unassigned and update the revision. Remove no-longer-shortlisted rows. A changed interview setup clears existing working and saved drafts, including settings and rows, and advances the revision. An unchanged setup leaves the revision intact. A confirmed schedule has no blockers, all rows confirmed, and stable interview IDs.

Generate, edit and confirm advance the current revision on success. Saving does not advance it. PA4 persists the schedule and its revision across server restarts. A working draft can be reloaded, and `savedRevision` identifies the revision the Executive explicitly saved. Rejections leave the schedule unchanged.

## Common inputs and refusals

Every endpoint here is Executive-only and requires a campaign ID. JSON action bodies with a `revision` field use an integer at least 1. Draft-only actions first check that a draft exists, then that revision matches before changing it. 409 `schedule_not_generated` requests generation first. 409 `stale_schedule` includes `details.currentRevision` so the client can reload. Except for a repeat of an already successful confirmation, schedule mutations after confirmation return 409 `campaign_locked`. Use the shared access, path and validation errors as applicable.

## GET /api/campaigns/{campaignId}/schedule

Returns 200 with the current Schedule object, including its blockers. Before generation, settings is null and there are no rows. After confirmation, the response is read-only.

On the default seed, A01 is the only application awaiting screening. A02 is shortlisted and A03 is already rejected.

```http
GET /api/campaigns/CF-2026/schedule
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "state": "not_generated",
  "revision": 0,
  "savedRevision": null,
  "settings": null,
  "rows": [],
  "counts": {"proposed":0,"unassigned":0,"conflict":0,"confirmed":0},
  "blockers": [
    {"code":"applications_open","applicationIds":[]},
    {"code":"screening_incomplete","applicationIds":["A01"]},
    {"code":"schedule_not_generated","applicationIds":[]}
  ],
  "confirmedAt": null
}
```

## POST /api/campaigns/{campaignId}/schedule/generate

Requires a JSON body with the four settings fields above. The time window is increasing, on one local date, at least one slot long and uses the campaign's configured duration of 15, 20 or 30 minutes. Generated assignments must fit fully in the window, use an interviewer qualified for the position, select a room from the configured list, and use a club slot selected by both people. Process shortlisted application IDs in ascending order. In the standard fixture choose the earliest available slot and then the lowest available interviewer and room IDs. Do not assign overlapping interviews during automatic generation. If a candidate cannot be scheduled, keep an unassigned row with a reason.

Returns 200 with the new working Schedule and revision. The savedRevision still refers to the last explicitly saved draft, if any. 400 for invalid window, date or duration. 409 `no_shortlisted_applications` if there is no shortlist, or `campaign_locked` as above. See the [generated draft examples](workflow-examples.md#close-and-schedule).

```http
POST /api/campaigns/CF-2026/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-10","startTime":"09:00","endTime":"09:40","durationMinutes":25}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "code": "validation_failed",
  "message": "Check the highlighted fields.",
  "fieldErrors": {"durationMinutes":"Use the campaign slot duration."},
  "details": {}
}
```

## PATCH /api/campaigns/{campaignId}/schedule/assignments/{applicationId}

Requires revision and assignment. Set assignment to null to clear it, or supply exactly `{slotId,interviewerId,roomId}`. An unknown application or application in another campaign returns 404. A non-shortlisted application returns 409 `application_not_shortlisted`. Return 400 for invalid IDs, unqualified resources, unavailable people or a slot outside the draft window. With a valid manual edit, recalculate overlap and statuses for every affected row and return 200 with the full Schedule. Applicant identity is the owning account, so A01 and A02 overlap when the same student is assigned twice. Two assignments overlap only when each starts before the other's end. Report applicant, interviewer and room conflicts independently. See the [conflict and resolution examples](workflow-examples.md#close-and-schedule).

```http
PATCH /api/campaigns/CF-2026/schedule/assignments/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":1,"assignment":{"slotId":"S01","interviewerId":"I02","roomId":"R02"}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"schedule_not_generated","message":"Generate a schedule draft first.","fieldErrors":{},"details":{}}
```

## PUT /api/campaigns/{campaignId}/schedule/draft

Requires `{revision}`. Save the matching working draft and return 200 with the Schedule showing savedRevision equal to revision. The draft can still be edited. The common revision and lock errors apply. See the [save example](workflow-examples.md#close-and-schedule).

```http
PUT /api/campaigns/CF-2026/schedule/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":1}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"schedule_not_generated","message":"Generate a schedule draft first.","fieldErrors":{},"details":{}}
```

## GET /api/campaigns/{campaignId}/schedule.csv

Returns 200 with the displayed working or confirmed schedule in UTF-8 CSV, in application ID order. Header is `applicationId,applicantName,positionName,status,startsAt,endsAt,interviewerName,roomName`. Use empty fields for unassigned times and resources. Before generation return 409 `schedule_not_generated`. See the [successful CSV response](workflow-examples.md#close-and-schedule).

```http
GET /api/campaigns/CF-2026/schedule.csv
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"schedule_not_generated","message":"Generate a schedule draft first.","fieldErrors":{},"details":{}}
```

## POST /api/campaigns/{campaignId}/schedule/confirm

Requires `{revision}`. If no schedule has been generated return 409 `schedule_not_generated`. For a current draft, recheck all blockers regardless of whether it was explicitly saved. Return 409 `confirmation_blocked` with `details.blockers` in the same shape as the Schedule. Otherwise confirm atomically, set confirmedAt, assign the stable interview IDs, lock related edits and return 200 with the confirmed Schedule. If the caller repeats the original successful confirmation revision or sends the current confirmed revision, return the same confirmed Schedule. Other revisions return the common stale revision error. See the [confirmation examples](workflow-examples.md#close-and-schedule).

```http
POST /api/campaigns/CF-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":1}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"schedule_not_generated","message":"Generate a schedule draft first.","fieldErrors":{},"details":{}}
```

## Changes

- 2026-11-29 — Defined the initial PA3 contract.
- 2026-12-03 — Specified PA4 draft persistence and retained A01 as the sole screening blocker on the default seed.
