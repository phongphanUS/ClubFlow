# Ordered recruitment workflow examples

Start this file from the default PA4 seed. Its requests create all additional state they need, so it runs independently of the resource files. The workflow changes records. Reseed and restart before repeating it.

## Apply and screen

### Submit a valid PDF application

Student B already owns A03 for Communications. This submission is for Content and receives A04.

```sh
curl -i http://localhost:3001/api/campaigns/CF-2026/applications \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F "studentName=Student B" \
  -F "studentId=DEMO-B" \
  -F "email=studentb@clubflow.test" \
  -F "phone=0900000002" \
  -F "positionId=P-CONTENT" \
  -F "motivation=I want to write for the club." \
  -F "availabilitySlotIds=S01" -F "availabilitySlotIds=S02" \
  -F "cv=@{{file:student-b.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8
Location: /api/applications/A04

{
  "application": {
    "summary": {
      "id": "A04",
      "campaignId": "CF-2026",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "applicantName": "Student B",
      "submittedAt": "2026-11-02T09:00:00+07:00",
      "screeningStatus": "submitted",
      "interview": null,
      "result": null
    },
    "student": {
      "name": "Student B",
      "studentId": "DEMO-B",
      "email": "studentb@clubflow.test",
      "phone": "0900000002"
    },
    "motivation": "I want to write for the club.",
    "availabilitySlotIds": ["S01","S02"],
    "cv": {"fileName":"student-b.pdf","sizeBytes":204800}
  }
}
```

### Screen independently

Shortlist A01 without modifying its seeded note, then reject A04. A02 stays shortlisted and A03 stays rejected.

```http
PATCH /api/applications/A01/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus":"shortlisted"}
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
      "screeningStatus": "shortlisted",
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
PATCH /api/applications/A04/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus":"rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "application": {
    "summary": {
      "id": "A04",
      "campaignId": "CF-2026",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "applicantName": "Student B",
      "submittedAt": "2026-11-02T09:00:00+07:00",
      "screeningStatus": "rejected",
      "interview": null,
      "result": null
    },
    "student": {
      "name": "Student B",
      "studentId": "DEMO-B",
      "email": "studentb@clubflow.test",
      "phone": "0900000002"
    },
    "motivation": "I want to write for the club.",
    "availabilitySlotIds": ["S01","S02"],
    "cv": {"fileName":"student-b.pdf","sizeBytes":204800},
    "internalNote": "",
    "assessment": null,
    "resultDraft": null
  }
}
```

```http
GET /api/applications/A02
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "application": {
    "summary": {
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
    "student": {
      "name": "Student A",
      "studentId": "DEMO-A",
      "email": "studenta@clubflow.test",
      "phone": "0900000001"
    },
    "motivation": "I want to support club campaigns.",
    "availabilitySlotIds": ["S01","S02"],
    "cv": {"fileName":"student-a-comms.pdf","sizeBytes":2048}
  }
}
```

## Close and schedule

### Close applications

End the window early and check that Student B's repeat Communications request is refused because the campaign is closed. The closed-state check precedes duplicate detection for A03.

```http
POST /api/campaigns/CF-2026/close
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
    "closedAt": "2026-11-02T09:00:00+07:00",
    "applicationState": "closed",
    "status": "published",
    "locked": false
  }
}
```

```sh
curl -i http://localhost:3001/api/campaigns/CF-2026/applications \
  -H "Authorization: Bearer {{token:studentB}}" \
  -F "studentName=Student B" \
  -F "studentId=DEMO-B" \
  -F "email=studentb@clubflow.test" \
  -F "phone=0900000002" \
  -F "positionId=P-COMMS" \
  -F "motivation=I want to write for the club." \
  -F "availabilitySlotIds=S01" -F "availabilitySlotIds=S02" \
  -F "cv=@{{file:student-b.pdf:200KB}};type=application/pdf"
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"applications_closed","message":"Applications are closed.","fieldErrors":{},"details":{}}
```

### Generate a narrow draft

Only the first shortlisted application fits. Confirmation names the remaining unassigned application.

```http
POST /api/campaigns/CF-2026/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-10","startTime":"09:00","endTime":"09:20","durationMinutes":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "state": "draft",
  "revision": 1,
  "savedRevision": null,
  "settings": {"date":"2026-11-10","startTime":"09:00","endTime":"09:20","durationMinutes":20},
  "rows": [
    {
      "applicationId": "A01",
      "applicantName": "Student A",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "status": "proposed",
      "assignment": {
        "slotId": "S01",
        "startsAt": "2026-11-10T09:00:00+07:00",
        "endsAt": "2026-11-10T09:20:00+07:00",
        "interviewerId": "I01",
        "interviewerName": "Interviewer Content",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": null
      },
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A02",
      "applicantName": "Student A",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "status": "unassigned",
      "assignment": null,
      "reason": {"code":"no_eligible_slot","message":"No eligible slot fits the schedule window."},
      "conflicts": []
    }
  ],
  "counts": {"proposed":1,"unassigned":1,"conflict":0,"confirmed":0},
  "blockers": [{"code":"unassigned","applicationIds":["A02"]}],
  "confirmedAt": null
}
```

```http
POST /api/campaigns/CF-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":1}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{
  "code": "confirmation_blocked",
  "message": "Resolve the listed blockers before confirming.",
  "fieldErrors": {},
  "details": {"blockers":[{"code":"unassigned","applicationIds":["A02"]}]}
}
```

### Generate a wider draft and introduce a conflict

The generated slots are adjacent. Move A02 to the first slot, with a different interviewer and room, to isolate the shared-applicant overlap.

```http
POST /api/campaigns/CF-2026/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-10","startTime":"09:00","endTime":"09:40","durationMinutes":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "state": "draft",
  "revision": 2,
  "savedRevision": null,
  "settings": {"date":"2026-11-10","startTime":"09:00","endTime":"09:40","durationMinutes":20},
  "rows": [
    {
      "applicationId": "A01",
      "applicantName": "Student A",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "status": "proposed",
      "assignment": {
        "slotId": "S01",
        "startsAt": "2026-11-10T09:00:00+07:00",
        "endsAt": "2026-11-10T09:20:00+07:00",
        "interviewerId": "I01",
        "interviewerName": "Interviewer Content",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": null
      },
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A02",
      "applicantName": "Student A",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "status": "proposed",
      "assignment": {
        "slotId": "S02",
        "startsAt": "2026-11-10T09:20:00+07:00",
        "endsAt": "2026-11-10T09:40:00+07:00",
        "interviewerId": "I02",
        "interviewerName": "Interviewer Communications",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": null
      },
      "reason": null,
      "conflicts": []
    }
  ],
  "counts": {"proposed":2,"unassigned":0,"conflict":0,"confirmed":0},
  "blockers": [],
  "confirmedAt": null
}
```

```http
PATCH /api/campaigns/CF-2026/schedule/assignments/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":2,"assignment":{"slotId":"S01","interviewerId":"I02","roomId":"R02"}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "state": "draft",
  "revision": 3,
  "savedRevision": null,
  "settings": {"date":"2026-11-10","startTime":"09:00","endTime":"09:40","durationMinutes":20},
  "rows": [
    {
      "applicationId": "A01",
      "applicantName": "Student A",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "status": "conflict",
      "assignment": {
        "slotId": "S01",
        "startsAt": "2026-11-10T09:00:00+07:00",
        "endsAt": "2026-11-10T09:20:00+07:00",
        "interviewerId": "I01",
        "interviewerName": "Interviewer Content",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": null
      },
      "reason": null,
      "conflicts": [{"type":"applicant","applicationId":"A02"}]
    },
    {
      "applicationId": "A02",
      "applicantName": "Student A",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "status": "conflict",
      "assignment": {
        "slotId": "S01",
        "startsAt": "2026-11-10T09:00:00+07:00",
        "endsAt": "2026-11-10T09:20:00+07:00",
        "interviewerId": "I02",
        "interviewerName": "Interviewer Communications",
        "roomId": "R02",
        "roomName": "Room 102",
        "interviewId": null
      },
      "reason": null,
      "conflicts": [{"type":"applicant","applicationId":"A01"}]
    }
  ],
  "counts": {"proposed":0,"unassigned":0,"conflict":2,"confirmed":0},
  "blockers": [{"code":"conflict","applicationIds":["A01","A02"]}],
  "confirmedAt": null
}
```

```http
POST /api/campaigns/CF-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":3}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{
  "code": "confirmation_blocked",
  "message": "Resolve the listed blockers before confirming.",
  "fieldErrors": {},
  "details": {"blockers":[{"code":"conflict","applicationIds":["A01","A02"]}]}
}
```

### Resolve, save and export the schedule

Restore the adjacent assignment. Both rows are proposed and the saved revision is visible.

```http
PATCH /api/campaigns/CF-2026/schedule/assignments/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":3,"assignment":{"slotId":"S02","interviewerId":"I02","roomId":"R01"}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "state": "draft",
  "revision": 4,
  "savedRevision": null,
  "settings": {"date":"2026-11-10","startTime":"09:00","endTime":"09:40","durationMinutes":20},
  "rows": [
    {
      "applicationId": "A01",
      "applicantName": "Student A",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "status": "proposed",
      "assignment": {
        "slotId": "S01",
        "startsAt": "2026-11-10T09:00:00+07:00",
        "endsAt": "2026-11-10T09:20:00+07:00",
        "interviewerId": "I01",
        "interviewerName": "Interviewer Content",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": null
      },
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A02",
      "applicantName": "Student A",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "status": "proposed",
      "assignment": {
        "slotId": "S02",
        "startsAt": "2026-11-10T09:20:00+07:00",
        "endsAt": "2026-11-10T09:40:00+07:00",
        "interviewerId": "I02",
        "interviewerName": "Interviewer Communications",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": null
      },
      "reason": null,
      "conflicts": []
    }
  ],
  "counts": {"proposed":2,"unassigned":0,"conflict":0,"confirmed":0},
  "blockers": [],
  "confirmedAt": null
}
```

```http
PUT /api/campaigns/CF-2026/schedule/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":4}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "state": "draft",
  "revision": 4,
  "savedRevision": 4,
  "settings": {"date":"2026-11-10","startTime":"09:00","endTime":"09:40","durationMinutes":20},
  "rows": [
    {
      "applicationId": "A01",
      "applicantName": "Student A",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "status": "proposed",
      "assignment": {
        "slotId": "S01",
        "startsAt": "2026-11-10T09:00:00+07:00",
        "endsAt": "2026-11-10T09:20:00+07:00",
        "interviewerId": "I01",
        "interviewerName": "Interviewer Content",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": null
      },
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A02",
      "applicantName": "Student A",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "status": "proposed",
      "assignment": {
        "slotId": "S02",
        "startsAt": "2026-11-10T09:20:00+07:00",
        "endsAt": "2026-11-10T09:40:00+07:00",
        "interviewerId": "I02",
        "interviewerName": "Interviewer Communications",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": null
      },
      "reason": null,
      "conflicts": []
    }
  ],
  "counts": {"proposed":2,"unassigned":0,"conflict":0,"confirmed":0},
  "blockers": [],
  "confirmedAt": null
}
```

```http
GET /api/campaigns/CF-2026/schedule.csv
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="CF-2026-schedule.csv"
```

### Confirm and lock the schedule

Only the valid shortlist is confirmed. The confirmed schedule refuses further screening edits.

```http
POST /api/campaigns/CF-2026/schedule/confirm
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":4}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "campaignId": "CF-2026",
  "state": "confirmed",
  "revision": 5,
  "savedRevision": 4,
  "settings": {"date":"2026-11-10","startTime":"09:00","endTime":"09:40","durationMinutes":20},
  "rows": [
    {
      "applicationId": "A01",
      "applicantName": "Student A",
      "positionId": "P-CONTENT",
      "positionName": "Content",
      "status": "confirmed",
      "assignment": {
        "slotId": "S01",
        "startsAt": "2026-11-10T09:00:00+07:00",
        "endsAt": "2026-11-10T09:20:00+07:00",
        "interviewerId": "I01",
        "interviewerName": "Interviewer Content",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": "V-A01"
      },
      "reason": null,
      "conflicts": []
    },
    {
      "applicationId": "A02",
      "applicantName": "Student A",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "status": "confirmed",
      "assignment": {
        "slotId": "S02",
        "startsAt": "2026-11-10T09:20:00+07:00",
        "endsAt": "2026-11-10T09:40:00+07:00",
        "interviewerId": "I02",
        "interviewerName": "Interviewer Communications",
        "roomId": "R01",
        "roomName": "Room 101",
        "interviewId": "V-A02"
      },
      "reason": null,
      "conflicts": []
    }
  ],
  "counts": {"proposed":0,"unassigned":0,"conflict":0,"confirmed":2},
  "blockers": [],
  "confirmedAt": "2026-11-02T09:00:00+07:00"
}
```

```http
PATCH /api/applications/A01/screening
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"screeningStatus":"rejected"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"campaign_locked","message":"The confirmed campaign is read-only.","fieldErrors":{},"details":{}}
```

## Assess and release

### Read the assigned interview and CV

The assigned interviewer can view A01 and its CV. A02 belongs to another interviewer.

```http
GET /api/me/interviews
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "items": [
    {
      "id": "V-A01",
      "startsAt": "2026-11-10T09:00:00+07:00",
      "endsAt": "2026-11-10T09:20:00+07:00",
      "roomId": "R01",
      "roomName": "Room 101",
      "applicationId": "A01",
      "applicantName": "Student A",
      "positionName": "Content",
      "cvPath": "/api/applications/A01/cv",
      "assessment": null
    }
  ]
}
```

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: inline; filename="student-a.pdf"
Cache-Control: no-store
```

```http
GET /api/applications/A02/cv
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"code":"not_found","message":"The requested resource was not found.","fieldErrors":{},"details":{}}
```

### Submit one assessment

The assigned interviewer can submit once for the confirmed interview.

```http
POST /api/interviews/V-A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating":4,"feedback":"Clear examples and practical ideas."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{
  "assessment": {
    "interviewId": "V-A01",
    "interviewerId": "I01",
    "rating": 4,
    "feedback": "Clear examples and practical ideas.",
    "submittedAt": "2026-11-02T09:00:00+07:00"
  }
}
```

```http
POST /api/interviews/V-A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"rating":4,"feedback":"Clear examples and practical ideas."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"code":"assessment_exists","message":"An assessment already exists for this interview.","fieldErrors":{},"details":{}}
```

### Record a draft result

A draft result is visible to the Executive. The Applicant still receives a null result.

```http
PUT /api/applications/A01/result
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"pass"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"result":{"applicationId":"A01","decision":"pass","publishedAt":null}}
```

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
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
      "screeningStatus": "shortlisted",
      "interview": {
        "id": "V-A01",
        "startsAt": "2026-11-10T09:00:00+07:00",
        "endsAt": "2026-11-10T09:20:00+07:00",
        "roomId": "R01",
        "roomName": "Room 101"
      },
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
    "cv": {"fileName":"student-a.pdf","sizeBytes":2048}
  }
}
```

### Publish and notify once

Publish A01 twice. The response is stable, and Student A sees one notification and no released result for A02.

```http
POST /api/applications/A01/result/publish
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"result":{"applicationId":"A01","decision":"pass","publishedAt":"2026-11-02T09:00:00+07:00"}}
```

```http
POST /api/applications/A01/result/publish
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"result":{"applicationId":"A01","decision":"pass","publishedAt":"2026-11-02T09:00:00+07:00"}}
```

```http
GET /api/me/notifications
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "items": [
    {
      "id": "N-A01",
      "applicationId": "A01",
      "type": "result_published",
      "message": "Your result for Content is available.",
      "createdAt": "2026-11-02T09:00:00+07:00"
    }
  ]
}
```

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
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
      "screeningStatus": "shortlisted",
      "interview": {
        "id": "V-A01",
        "startsAt": "2026-11-10T09:00:00+07:00",
        "endsAt": "2026-11-10T09:20:00+07:00",
        "roomId": "R01",
        "roomName": "Room 101"
      },
      "result": {"decision":"pass","publishedAt":"2026-11-02T09:00:00+07:00"}
    },
    "student": {
      "name": "Student A",
      "studentId": "DEMO-A",
      "email": "studenta@clubflow.test",
      "phone": "0900000001"
    },
    "motivation": "I want to write clear recruitment content.",
    "availabilitySlotIds": ["S01","S02"],
    "cv": {"fileName":"student-a.pdf","sizeBytes":2048}
  }
}
```

```http
GET /api/applications/A02
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "application": {
    "summary": {
      "id": "A02",
      "campaignId": "CF-2026",
      "positionId": "P-COMMS",
      "positionName": "Communications",
      "applicantName": "Student A",
      "submittedAt": "2026-10-25T09:00:00+07:00",
      "screeningStatus": "shortlisted",
      "interview": {
        "id": "V-A02",
        "startsAt": "2026-11-10T09:20:00+07:00",
        "endsAt": "2026-11-10T09:40:00+07:00",
        "roomId": "R01",
        "roomName": "Room 101"
      },
      "result": null
    },
    "student": {
      "name": "Student A",
      "studentId": "DEMO-A",
      "email": "studenta@clubflow.test",
      "phone": "0900000001"
    },
    "motivation": "I want to support club campaigns.",
    "availabilitySlotIds": ["S01","S02"],
    "cv": {"fileName":"student-a-comms.pdf","sizeBytes":2048}
  }
}
```

## Changes

- 2026-11-29 — Defined the initial PA3 contract.
- 2026-12-03 — Made the PA4 workflow independent from a fresh seed, updated the new submission and screening to A04, and preserved A01's seeded note throughout the workflow.
