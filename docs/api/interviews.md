# Assigned interviews and assessments

## GET /api/me/interviews

Interviewer only. Returns 200 with `{items: AssignedInterview[]}`, sorted by startsAt then ID ascending. Only confirmed interviews assigned to the caller are listed. Each row has `id`, `applicationId`, `applicantName`, `positionName`, `startsAt`, `endsAt`, `roomId`, `roomName`, `cvPath` (relative API path) and `assessment` (Assessment or null). A CV link still needs Bearer authorization on its request. Internal screening notes and other candidates' records are never included. See the [confirmed interview example](workflow-examples.md#assess-and-release).

```http
GET /api/me/interviews
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"items":[]}
```

## POST /api/interviews/{interviewId}/assessment

Interviewer assigned to the confirmed interview. Body is JSON with integer `rating` (1–5) and string `feedback` (1–2,000 characters after trimming). Both are required. Returns 201 with `{assessment: Assessment}`. Assessment contains `interviewId`, `interviewerId`, `rating`, `feedback` and `submittedAt`. Feedback stays available to the assigned Interviewer and Executive. 400 identifies invalid fields. Missing or inaccessible assignments return 404. A duplicate for the same interview returns 409 `assessment_exists`. See the [successful assessment](workflow-examples.md#assess-and-release).

```http
POST /api/interviews/V-A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating":4,"feedback":"Clear examples and practical ideas."}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"code":"not_found","message":"The requested resource was not found.","fieldErrors":{},"details":{}}
```

## Changes

- 2026-11-29 — Defined the initial PA3 contract.
