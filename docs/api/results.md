# Application results and notifications

## Shared types

`ResultRecord` contains `applicationId`, `decision` (pass or fail), and `publishedAt` (instant or null). Applicant application reads return the published projection described in [Applications](applications.md). A draft does not appear there.

`Notification` has `id`, `applicationId`, `type` (always `result_published` here), `message` (text), and `createdAt` (instant). The API delivers a feed. There is no mark-read mutation in this contract.

## PUT /api/applications/{applicationId}/result

Executive. Requires JSON `{decision}`, either `pass` or `fail`. An assessment on the confirmed interview must already exist. Returns 200 with `{result: ResultRecord}`. This creates or replaces the unpublished draft, with publishedAt null. Invalid decision returns 400. A missing assessment returns 409 `assessment_required`. Once published the record cannot be edited and this route returns 409 `result_already_published`. See the [draft result example](workflow-examples.md#assess-and-release).

```http
PUT /api/applications/A01/result
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"pass"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"assessment_required","message":"An assessment is required before recording a result.","fieldErrors":{},"details":{}}
```

## POST /api/applications/{applicationId}/result/publish

Executive. No body. Publish the recorded result and create exactly one notification for the Applicant. Returns 200 with `{result: ResultRecord}`, including publishedAt. Publication and notification are atomic. A repeat returns the existing result and does not create another notification. If there is no recorded result, returns 409 `result_not_recorded`. See the [successful publication](workflow-examples.md#assess-and-release).

```http
POST /api/applications/A01/result/publish
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"result_not_recorded","message":"Record a result before publishing it.","fieldErrors":{},"details":{}}
```

## GET /api/me/notifications

Applicant only. Returns 200 `{items: Notification[]}`. Returns only the caller's notifications, newest first by createdAt with ascending ID as the tie-breaker. An empty feed returns items as an empty list.

```http
GET /api/me/notifications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"items":[]}
```

## Changes

- 2026-11-29 — Defined the initial PA3 contract.
