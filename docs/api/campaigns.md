# Campaigns

## Field definitions

| Field | Input and output |
| --- | --- |
| name, clubName | Strings up to 120 characters each. Both required and nonblank to publish. |
| description, instructions | Strings up to 4,000 characters each. Both required and nonblank to publish. |
| timeZone | String. The supported value and draft default is `Asia/Ho_Chi_Minh`. |
| opensAt, closesAt | RFC 3339 timestamp or null in drafts. Publication requires both and closesAt strictly after opensAt. |
| departments | Array of up to 20 objects with `id?`, `name` (up to 100 characters) and `positions`. At publication there must be at least one department, and each needs a nonblank name and at least one position. |
| departments[].positions | Array of up to 30 objects per department with `id?`, `name` (up to 100 characters), `quota` (integer 1–100 or null in drafts), `description` and `requirements` (up to 2,000 characters each). Publication requires all position fields. |

Draft writes may omit fields. New drafts default text to `""`, dates and quotas to null, and lists to `[]`. In incomplete nested draft rows the same defaults apply. Supplied IDs identify existing rows in PATCH and Publish. Omit the ID for a new row. Create accepts only rows without client-supplied IDs. Read responses always include server-assigned IDs. IDs cannot be reused across rows. A referenced department or position is protected from removal. Campaign configuration and its references are updated atomically.

`CampaignPublic` contains `id`, all seven scalar campaign input fields, `departments`, `publishedAt`, `closedAt` and `applicationState`. `publishedAt` is nullable in Executive drafts. `closedAt` is the early closure instant or null. `applicationState` is `not_open`, `open` or `closed`. It is open only when published and the effective interval contains the current time. The effective deadline is the earlier of closesAt and a non-null closedAt.

`CampaignExecutive` has the same fields plus `status` (`draft` or `published`) and `locked` (boolean). Confirming the schedule sets locked. All campaign mutations thereafter return 409 `campaign_locked`. Removing a referenced row before lock returns 409 `campaign_rows_in_use` with `details.resourceIds` listing the affected IDs.

## GET /api/campaigns/current

Public. Returns 200 `{campaign: CampaignPublic | null}`. Null indicates no published campaign. An already closed published campaign remains visible.

```http
GET /api/campaigns/current
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaign": {
    "id": "CF-2026",
    "name": "ClubFlow Recruitment 2026",
    "clubName": "ClubFlow",
    "description": "Join the ClubFlow student club.",
    "instructions": "Choose a position and attach your CV.",
    "opensAt": "2026-10-20T08:00:00+07:00",
    "closesAt": "2026-11-05T23:59:00+07:00",
    "timeZone": "Asia/Ho_Chi_Minh",
    "departments": [
      {
        "id": "D01",
        "name": "Operations",
        "positions": [
          {
            "id": "P-CONTENT",
            "name": "Content",
            "quota": 3,
            "description": "Write recruitment content.",
            "requirements": "Submit a writing sample."
          },
          {
            "id": "P-COMMS",
            "name": "Communications",
            "quota": 3,
            "description": "Coordinate club communications.",
            "requirements": "Describe a campaign you worked on."
          }
        ]
      }
    ],
    "publishedAt": "2026-10-19T09:00:00+07:00",
    "closedAt": null,
    "applicationState": "open"
  }
}
```

## GET /api/campaigns

Executive. Returns 200 `{items: CampaignExecutive[]}`. Contains zero or one campaign.

```http
GET /api/campaigns
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "items": [
    {
      "id": "CF-2026",
      "name": "ClubFlow Recruitment 2026",
      "clubName": "ClubFlow",
      "description": "Join the ClubFlow student club.",
      "instructions": "Choose a position and attach your CV.",
      "opensAt": "2026-10-20T08:00:00+07:00",
      "closesAt": "2026-11-05T23:59:00+07:00",
      "timeZone": "Asia/Ho_Chi_Minh",
      "departments": [
        {
          "id": "D01",
          "name": "Operations",
          "positions": [
            {
              "id": "P-CONTENT",
              "name": "Content",
              "quota": 3,
              "description": "Write recruitment content.",
              "requirements": "Submit a writing sample."
            },
            {
              "id": "P-COMMS",
              "name": "Communications",
              "quota": 3,
              "description": "Coordinate club communications.",
              "requirements": "Describe a campaign you worked on."
            }
          ]
        }
      ],
      "publishedAt": "2026-10-19T09:00:00+07:00",
      "closedAt": null,
      "applicationState": "open",
      "status": "published",
      "locked": false
    }
  ]
}
```

## POST /api/campaigns

Executive. Body is the campaign draft fields above. Returns 201 `{campaign: CampaignExecutive}`, status draft, and `Location: /api/campaigns/{campaignId}` if no campaign exists. Returns 409 `campaign_exists` with `details.campaignId` if the one campaign already exists. Invalid body returns 400.

```http
POST /api/campaigns
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "name": "ClubFlow Recruitment 2026",
  "clubName": "ClubFlow",
  "description": "Join the ClubFlow student club.",
  "instructions": "Choose a position and attach your CV.",
  "opensAt": "2026-10-20T08:00:00+07:00",
  "closesAt": "2026-11-05T23:59:00+07:00",
  "timeZone": "Asia/Ho_Chi_Minh",
  "departments": [
    {
      "name": "Operations",
      "positions": [
        {
          "name": "Content",
          "quota": 3,
          "description": "Write recruitment content.",
          "requirements": "Submit a writing sample."
        },
        {
          "name": "Communications",
          "quota": 3,
          "description": "Coordinate club communications.",
          "requirements": "Describe a campaign you worked on."
        }
      ]
    }
  ]
}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"campaign_exists","message":"There is already a campaign.","fieldErrors":{},"details":{"campaignId":"CF-2026"}}
```

### Create success in an isolated test database

For the automated R1 test, start with an empty database, apply the schema and provision the fictional Executive account needed for sign-in. Sign in as `exec` and send the same create request above. Expect 201 with `Location: /api/campaigns/CF-2026` and a campaign result with the supplied fields, server-assigned row IDs, `status: "draft"`, `applicationState: "not_open"`, `locked: false`, and null publication and early closure timestamps. The fenced contract examples use the default published seed.

## GET /api/campaigns/{campaignId}

Executive. The path ID selects the campaign. Returns 200 `{campaign: CampaignExecutive}`. Missing campaign returns 404.

```http
GET /api/campaigns/CF-2026
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaign": {
    "id": "CF-2026",
    "name": "ClubFlow Recruitment 2026",
    "clubName": "ClubFlow",
    "description": "Join the ClubFlow student club.",
    "instructions": "Choose a position and attach your CV.",
    "opensAt": "2026-10-20T08:00:00+07:00",
    "closesAt": "2026-11-05T23:59:00+07:00",
    "timeZone": "Asia/Ho_Chi_Minh",
    "departments": [
      {
        "id": "D01",
        "name": "Operations",
        "positions": [
          {
            "id": "P-CONTENT",
            "name": "Content",
            "quota": 3,
            "description": "Write recruitment content.",
            "requirements": "Submit a writing sample."
          },
          {
            "id": "P-COMMS",
            "name": "Communications",
            "quota": 3,
            "description": "Coordinate club communications.",
            "requirements": "Describe a campaign you worked on."
          }
        ]
      }
    ],
    "publishedAt": "2026-10-19T09:00:00+07:00",
    "closedAt": null,
    "applicationState": "open",
    "status": "published",
    "locked": false
  }
}
```

## PATCH /api/campaigns/{campaignId}

Executive. Body is a nonempty subset of draft fields. Omitted fields keep their values. A supplied departments array replaces the department/position tree. Drafts may be incomplete. In a published campaign, validate the merged fields for publication. An early closure cannot be cleared by editing the dates. Before locking, saves may update the public configuration. Returns 200 `{campaign: CampaignExecutive}`. Returns 400 on invalid input and 409 `campaign_locked` or `campaign_rows_in_use` as described above.

```http
PATCH /api/campaigns/CF-2026
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"description":"Join the ClubFlow student club."}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaign": {
    "id": "CF-2026",
    "name": "ClubFlow Recruitment 2026",
    "clubName": "ClubFlow",
    "description": "Join the ClubFlow student club.",
    "instructions": "Choose a position and attach your CV.",
    "opensAt": "2026-10-20T08:00:00+07:00",
    "closesAt": "2026-11-05T23:59:00+07:00",
    "timeZone": "Asia/Ho_Chi_Minh",
    "departments": [
      {
        "id": "D01",
        "name": "Operations",
        "positions": [
          {
            "id": "P-CONTENT",
            "name": "Content",
            "quota": 3,
            "description": "Write recruitment content.",
            "requirements": "Submit a writing sample."
          },
          {
            "id": "P-COMMS",
            "name": "Communications",
            "quota": 3,
            "description": "Coordinate club communications.",
            "requirements": "Describe a campaign you worked on."
          }
        ]
      }
    ],
    "publishedAt": "2026-10-19T09:00:00+07:00",
    "closedAt": null,
    "applicationState": "open",
    "status": "published",
    "locked": false
  }
}
```

## POST /api/campaigns/{campaignId}/publish

Executive. Body is the complete campaign form using the input fields above. Validate before changing state. Returns 200 `{campaign: CampaignExecutive}` with status published. A valid repeat of the published form leaves the original publishedAt intact. For a published campaign, use PATCH to make edits. A valid changed form on Publish returns 409 `campaign_already_published`. Invalid fields return 400 and preserve the saved state. Referenced-row and locked errors also apply.

```http
POST /api/campaigns/CF-2026/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "name": "ClubFlow Recruitment 2026",
  "clubName": "ClubFlow",
  "description": "Join the ClubFlow student club.",
  "instructions": "Choose a position and attach your CV.",
  "opensAt": "2026-10-20T08:00:00+07:00",
  "closesAt": "2026-10-20T08:00:00+07:00",
  "timeZone": "Asia/Ho_Chi_Minh",
  "departments": [
    {
      "id": "D01",
      "name": "Operations",
      "positions": [
        {
          "id": "P-CONTENT",
          "name": "Content",
          "quota": 3,
          "description": "Write recruitment content.",
          "requirements": "Submit a writing sample."
        },
        {
          "id": "P-COMMS",
          "name": "Communications",
          "quota": 3,
          "description": "Coordinate club communications.",
          "requirements": "Describe a campaign you worked on."
        }
      ]
    }
  ]
}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"code":"validation_failed","message":"Check the highlighted fields.","fieldErrors":{"closesAt":"Closing must be after opening."},"details":{}}
```

```http
POST /api/campaigns/CF-2026/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{
  "name": "ClubFlow Recruitment 2026",
  "clubName": "ClubFlow",
  "description": "Join the ClubFlow student club.",
  "instructions": "Choose a position and attach your CV.",
  "opensAt": "2026-10-20T08:00:00+07:00",
  "closesAt": "2026-11-05T23:59:00+07:00",
  "timeZone": "Asia/Ho_Chi_Minh",
  "departments": [
    {
      "id": "D01",
      "name": "Operations",
      "positions": [
        {
          "id": "P-CONTENT",
          "name": "Content",
          "quota": 3,
          "description": "Write recruitment content.",
          "requirements": "Submit a writing sample."
        },
        {
          "id": "P-COMMS",
          "name": "Communications",
          "quota": 3,
          "description": "Coordinate club communications.",
          "requirements": "Describe a campaign you worked on."
        }
      ]
    }
  ]
}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaign": {
    "id": "CF-2026",
    "name": "ClubFlow Recruitment 2026",
    "clubName": "ClubFlow",
    "description": "Join the ClubFlow student club.",
    "instructions": "Choose a position and attach your CV.",
    "opensAt": "2026-10-20T08:00:00+07:00",
    "closesAt": "2026-11-05T23:59:00+07:00",
    "timeZone": "Asia/Ho_Chi_Minh",
    "departments": [
      {
        "id": "D01",
        "name": "Operations",
        "positions": [
          {
            "id": "P-CONTENT",
            "name": "Content",
            "quota": 3,
            "description": "Write recruitment content.",
            "requirements": "Submit a writing sample."
          },
          {
            "id": "P-COMMS",
            "name": "Communications",
            "quota": 3,
            "description": "Coordinate club communications.",
            "requirements": "Describe a campaign you worked on."
          }
        ]
      }
    ],
    "publishedAt": "2026-10-19T09:00:00+07:00",
    "closedAt": null,
    "applicationState": "open",
    "status": "published",
    "locked": false
  }
}
```

For automated R1 tests, create the draft through the API first and use its returned row IDs in the publish form. An invalid form leaves the campaign a draft. A valid form publishes the draft and sets `publishedAt` using `APP_TODAY`.

For the default-seed R1 check in `BACKEND.md`, read `CF-2026` as Executive, try the publish form with a missing required field, a closing date before opening, or a missing position quota, then read the campaign again. Expect a field-specific 400 for each invalid form and the same published campaign afterward. Creation returns `campaign_exists` and the API has no transition back to draft. Whether the grader accepts the isolated automated test as evidence for draft preservation in the `BACKEND.md` check remains unresolved.

## POST /api/campaigns/{campaignId}/close

Executive. No body. Closes an open published campaign immediately and sets closedAt to the current clock. The configured closesAt is retained. On a published campaign already closed, return the current state without changing timestamps. Returns 200 `{campaign: CampaignExecutive}`. Returns 409 `campaign_not_open` if a campaign is a draft or its application window has not started, and `campaign_locked` after schedule confirmation. See the [successful close](workflow-examples.md#close-and-schedule) in the full workflow.

```http
POST /api/campaigns/CF-2026/close
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8

{"code":"forbidden","message":"This role cannot perform this action.","fieldErrors":{},"details":{}}
```

## Changes

- 2026-11-29 — Defined the initial PA3 contract.
- 2026-12-03 — Documented which R1 checks run from the PA4 default seed and how automated tests create a draft through the API in an isolated database.
