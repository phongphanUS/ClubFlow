# Applications, screening and CVs

## Response types

| Type | Exact fields |
| --- | --- |
| ApplicationSummary | `id`, `campaignId`, `positionId`, `positionName`, `applicantName` (strings), `submittedAt` (instant), `screeningStatus` (`submitted`, `shortlisted` or `rejected`), `interview` (InterviewPublic or null) and `result` (PublishedResult or null). |
| InterviewPublic | `id`, `startsAt`, `endsAt`, `roomId` and `roomName`. Populate only after schedule confirmation. |
| PublishedResult | `decision` (`pass` or `fail`) and `publishedAt` (instant). Populate only after results are published. |
| ApplicationDetail | `summary` (ApplicationSummary), `student` (object with string fields `name`, `studentId`, `email`, `phone`), `motivation` (string), `availabilitySlotIds` (ID array) and `cv` (object with `fileName` string and `sizeBytes` integer). |
| ExecutiveDetail | ApplicationDetail plus `internalNote` (string, empty on new submissions), `assessment` (the [assessment](interviews.md) or null) and `resultDraft` (the [result](results.md) or null). No Executive-only field appears in Applicant results. |
| Pagination | Integer `page`, `pageSize` and `totalItems`. |

An application belongs to the authenticated Applicant ID, independent of student contact fields. Screening and results are per application. Applicants see rejected screening status without a final result for non-interviewed applications.

## POST /api/campaigns/{campaignId}/applications

Applicant only. The campaign must be published and open. Body is multipart form data with the following fields.

| Field | Required value |
| --- | --- |
| studentName | Text, 1–120 characters. |
| studentId | Text, 1–32 ASCII letters, digits, underscores or hyphens. |
| email | Email syntax, up to 254 characters. |
| phone | Text, 7–25 characters, using digits, spaces, plus, parentheses or hyphens, with at least 7 digits. |
| positionId | A position ID in the campaign. |
| motivation | Text, nonblank, at most 300 words separated by Unicode whitespace. |
| availabilitySlotIds | Repeat the same form field once for each selected slot. Supply 1–240 distinct IDs currently offered by the club. |
| cv | One nonempty PDF of at most 5,242,880 bytes (5 MiB) whose first five bytes are `%PDF-`. Validate the bytes and size regardless of the supplied filename or media type. |

Returns 201 with `{application: ApplicationDetail}` and `Location: /api/applications/{applicationId}`. The initial screening status is submitted. PA4 stores the accepted PDF privately under a server-generated storage name. `cv.fileName` is a safe display name. Preserve an already safe PDF name such as `student-b.pdf` and use `cv.pdf` when the supplied name is unsuitable. `cv.sizeBytes` is the stored PDF size. A valid PDF with a path-like name or another extension is accepted. Rejected uploads leave no application or stored file. 400 `validation_failed` identifies invalid or missing fields, including CV size or signature, statement word count and unavailable slot IDs. An unpublished or missing campaign returns 404. 409 `applications_closed` or `applications_not_open` indicates the current application phase and takes precedence over duplicate detection. On an open campaign, 409 `duplicate_application` supplies `details.applicationId` for the same Applicant and position. A different position is permitted. See the [successful upload](workflow-examples.md#apply-and-screen).

```sh
curl -i http://localhost:3001/api/campaigns/CF-2026/applications \
  -H "Authorization: Bearer {{token:studentA}}" \
  -F "studentName=Student A" \
  -F "studentId=DEMO-A" \
  -F "email=studenta@clubflow.test" \
  -F "phone=0900000001" \
  -F "positionId=P-CONTENT" \
  -F "motivation=I want to write clear recruitment content." \
  -F "availabilitySlotIds=S01" -F "availabilitySlotIds=S02" \
  -F "cv=@{{file:student-a.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"duplicate_application","message":"You already applied for this position.","fieldErrors":{},"details":{"applicationId":"A01"}}
```

To check filename handling separately, start from a fresh seed and repeat the workflow's successful Student B Content upload with the same PDF bytes and multipart `filename=../../index.js`. Expect 201 for A04, `cv.fileName` equal to `cv.pdf`, and a generated storage name. The resulting CV is served as `application/pdf` to an authorized caller.

## GET /api/campaigns/{campaignId}/applications

Executive or Applicant. Path selects the campaign. Applicant may see only their own rows on a published campaign. Returns 200 with `{items: ApplicationSummary[], pagination: Pagination}`. Executive also receives `statistics` with integer `total`, `submitted`, `shortlisted` and `rejected` for the whole campaign before list filters. Pagination totalItems counts matching rows before slicing.

Query for both roles: `page` positive integer (default 1), `pageSize` integer 1–100 (default 20). Executive may also supply `q` (up to 100 characters, case-insensitive substring of applicant name, application ID or position name), `positionId` (campaign position), `status` (a screening status), `sort` (submittedAt, applicantName or positionName), and `order` (asc or desc). Default sort is submittedAt descending, tie by ascending ID. A page past the last one returns an empty list. Invalid filters or pagination return 400.

```http
GET /api/campaigns/CF-2026/applications?sort=submittedAt&order=asc
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "items": [
    {
      "id": "A01",
      "campaignId": "CF-2026",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "applicantName": "Student A",
      "submittedAt": "2026-10-24T09:00:00+07:00",
      "screeningStatus": "submitted",
      "interview": null,
      "result": null
    },
    {
      "id": "A02",
      "campaignId": "CF-2026",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "applicantName": "Student A",
      "submittedAt": "2026-10-25T09:00:00+07:00",
      "screeningStatus": "shortlisted",
      "interview": null,
      "result": null
    },
    {
      "id": "A03",
      "campaignId": "CF-2026",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "applicantName": "Student B",
      "submittedAt": "2026-10-26T09:00:00+07:00",
      "screeningStatus": "rejected",
      "interview": null,
      "result": null
    }
  ],
  "pagination": {"page":1,"pageSize":20,"totalItems":3},
  "statistics": {"total":3,"submitted":1,"shortlisted":1,"rejected":1}
}
```

```http
GET /api/campaigns/CF-2026/applications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "items": [
    {
      "id": "A02",
      "campaignId": "CF-2026",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "applicantName": "Student A",
      "submittedAt": "2026-10-25T09:00:00+07:00",
      "screeningStatus": "shortlisted",
      "interview": null,
      "result": null
    },
    {
      "id": "A01",
      "campaignId": "CF-2026",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "applicantName": "Student A",
      "submittedAt": "2026-10-24T09:00:00+07:00",
      "screeningStatus": "submitted",
      "interview": null,
      "result": null
    }
  ],
  "pagination": {"page":1,"pageSize":20,"totalItems":2}
}
```

```http
GET /api/campaigns/CF-2026/applications
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "items": [
    {
      "id": "A03",
      "campaignId": "CF-2026",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "applicantName": "Student B",
      "submittedAt": "2026-10-26T09:00:00+07:00",
      "screeningStatus": "rejected",
      "interview": null,
      "result": null
    }
  ],
  "pagination": {"page":1,"pageSize":20,"totalItems":1}
}
```

## GET /api/applications/{applicationId}

Executive or owning Applicant. Returns 200 with `{application: ExecutiveDetail | ApplicationDetail}`, keyed by caller role. Applicant requests for missing or other owners' IDs return the same 404.

```http
GET /api/applications/A01
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "application": {
    "summary": {
      "id": "A01",
      "campaignId": "CF-2026",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "applicantName": "Student A",
      "submittedAt": "2026-10-24T09:00:00+07:00",
      "screeningStatus": "submitted",
      "interview": null,
      "result": null
    },
    "student": {
      "name": "Student A",
      "studentId": "DEMO-A",
      "email": "studenta@clubflow.test",
      "phone": "0900000001"
    },
    "motivation": "I want to write clear recruitment content.",
    "availabilitySlotIds": ["S01","S02"],
    "cv": {"fileName":"student-a.pdf","sizeBytes":2048},
    "internalNote": "Seed screening note for A01.",
    "assessment": null,
    "resultDraft": null
  }
}
```

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentB}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"code":"not_found","message":"The requested resource was not found.","fieldErrors":{},"details":{}}
```

## GET /api/applications/{applicationId}/cv

Executive or an Interviewer assigned to the application's confirmed interview. Returns 200 PDF bytes with `Content-Type: application/pdf`, `Content-Disposition: inline; filename="<safe filename>"` and `Cache-Control: no-store`. An Interviewer requesting a CV without that assignment gets 404. An Applicant hitting this protected download route gets 403. Their own detail still includes attachment metadata.

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: inline; filename="student-a.pdf"
Cache-Control: no-store
```

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"code":"not_found","message":"The requested resource was not found.","fieldErrors":{},"details":{}}
```

## PATCH /api/applications/{applicationId}/screening

Executive. A nonempty JSON patch with `screeningStatus` (shortlisted or rejected) and/or `internalNote` (up to 2,000 characters, empty clears). Update only the selected application. Returns 200 with `{application: ExecutiveDetail}`. Invalid fields return 400. After confirmation return 409 `campaign_locked`. A changed screening decision on a working draft immediately adjusts shortlist eligibility and recalculates the draft revision and blockers. See the [successful screening](workflow-examples.md#apply-and-screen).

```http
PATCH /api/applications/A01/screening
Authorization: Bearer {{token:studentA}}
Content-Type: application/json

{"screeningStatus":"shortlisted"}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8

{"code":"forbidden","message":"This role cannot perform this action.","fieldErrors":{},"details":{}}
```

## GET /api/campaigns/{campaignId}/applications.csv

Executive. Accepts the Executive search, filter and sort parameters above, excluding page and pageSize. Returns 200 UTF-8 CSV with header `id,applicantName,positionName,submittedAt,screeningStatus`. Export all matching rows in the documented sort order and escape fields according to CSV quoting rules. Omit internal notes and contact details. Invalid query parameters return 400.

```http
GET /api/campaigns/CF-2026/applications.csv?status=shortlisted&sort=submittedAt&order=asc
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="CF-2026-applications.csv"
```

The example CSV must have one data row, A02, after its header.

## Changes

- 2026-11-29 — Defined the initial PA3 contract.
- 2026-12-03 — Updated the fresh-seed list and counts for Student B's A03, added the Student B ownership example, and specified PA4 CV validation, display names and private storage.
