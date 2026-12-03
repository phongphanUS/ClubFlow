# ClubFlow API contract

The user approved the 29-endpoint inventory on 2026-11-29. The PA4 Express server uses those same routes and response shapes. The browser uses relative `/api/...` paths.

## Shared conventions

- JSON requests use `Content-Type: application/json`. JSON replies use `application/json; charset=utf-8`. Upload and download formats are declared where used. Unless declared, a route has no request body or query parameters. Reject unexpected body fields, repeated query keys, invalid input types and unsupported query keys with 400.
- Send `Authorization: Bearer <token>` on protected requests. Public routes may be called without a token. The three signed-in roles are `executive`, `applicant` and `interviewer`. A role, owner or assignment is determined on the server.
- Resource IDs are case-sensitive opaque strings of 1–64 ASCII letters, digits, underscores or hyphens. The campaign ID allocator reserves current. Route the literal /api/campaigns/current before /api/campaigns/{campaignId} so the public lookup is unambiguous. Names and text are trimmed before validation and stored as text. Integer fields are JSON integers. For each reply type, listed keys are always present, including keys specified as nullable. Do not return undeclared private fields.
- Use RFC 3339 timestamps with explicit offset for instants. Responses are normalized to the campaign's `Asia/Ho_Chi_Minh` zone (+07:00). Dates are `YYYY-MM-DD`, and local schedule times are 24-hour `HH:mm`. Ranges are half-open, including the start and excluding the end.

### Error response

Every JSON error has the same four keys: `code` and `message` (strings), `fieldErrors` (field-to-message string map), and `details` (object, empty unless documented). Nested validation uses dot paths with zero-based indexes, such as `departments.0.positions.0.quota`. Malformed JSON uses `fieldErrors.body`. The server applies auth and access checks before validating a protected action or exposing object data.

| Status | Code or family | Meaning |
| --- | --- | --- |
| 400 | `validation_failed` | Invalid syntax, field, path ID, query or requested values. Provide a message for each detected invalid field. |
| 401 | `authentication_required`, `invalid_credentials` | Missing, malformed, invalid or expired protected token, or failed login. |
| 403 | `forbidden` | Authenticated user lacks the route's role. |
| 404 | `not_found` | Resource is missing or not visible to this owner or assignee. Use the same response for both cases. |
| 409 | Endpoint-specific code | A valid request is blocked by current state. `details` carries documented data when the browser needs it. |
| 500 | `internal_error` | Unexpected failure or PA3 mock error mode. Return a generic message with empty fieldErrors and details. The PA3 mock uses `Something went wrong. Try again.`. |

Public lookups return their documented empty response when there is no published campaign. Any endpoint that requires auth inherits 401. Named role restrictions inherit 403. Named resource lookups inherit 404. Field, path and query validation inherit 400. Workflow refusals are listed in the relevant resource document. Failed mutations leave state unchanged.

## Running the contract examples

Use the course-provided `contract-check.mjs` with Node 18+ and the [demo account aliases](../../FRONTEND.md#demo-accounts). For each file, stop the server, run `npm run seed` in `server/`, restart Express, and run `node <path-to-contract-check.mjs> --base http://localhost:3001 --repo . --only <file.md>` from the repository root. The checker uses the login example in `auth.md` to resolve demo token aliases even when checking a single file.

For an endpoint coverage check, start from another fresh seed and run the checker without `--only`. It reads this file first and then the remaining Markdown files in alphabetical order. The resource examples leave the seed intact, and the ordered [workflow examples](workflow-examples.md) create the state needed by their later requests. Check download headers and bytes separately from the checker's status and JSON comparison.

### PA4 default seed

- `npm run seed` restores one published campaign, `CF-2026`, the two configured rooms, interview slots `S01` and `S02` on `2026-11-10`, and the fictional demo accounts and CVs. There is no schedule, assessment, result or notification on a fresh seed.
- The application window runs from `2026-10-20T08:00:00+07:00` to `2026-11-05T23:59:00+07:00` unless closed early. `server/.env.example` sets `APP_TODAY=2026-11-02T09:00:00+07:00`, so the campaign starts open. This clock governs recruitment dates and timestamps. JWT issuance and expiry use the real clock.
- Student A owns `A01` for Content (submitted, with the Executive-only note `Seed screening note for A01.`) and `A02` for Communications (shortlisted). Student B owns `A03` for Communications (rejected, submitted at `2026-10-26T09:00:00+07:00`). The first new application after reseeding receives `A04`.
- The PA3 mock retains its own fixtures and modes. Its standard fixture has only `A01` and `A02`. See the [PA3 frontend guide](../../FRONTEND.md#how-to-run) for mock operation.

## Approved endpoint inventory

| Step | Method | Path | Access | Purpose | Resource document |
| --- | --- | --- | --- | --- | --- |
| C1 | GET | `/api/campaigns/current` | Public | Display the published campaign, opening/closing times, instructions, departments, positions, quotas, and requirements. Show an empty or unpublished message if no campaign is public. | [campaigns.md](campaigns.md) |
| C2 | POST | `/api/auth/login` | Public | Sign in with an email address or a numbered demo ID and password. Return a signed JWT and the account's role. | [auth.md](auth.md) |
| C2 | GET | `/api/auth/me` | Signed in | Verify the stored token and reload the current identity and role, including after a direct link or refresh. | [auth.md](auth.md) |
| C3 | GET | `/api/campaigns` | Executive | Discover the current campaign or show the create action when there is no draft or published campaign. | [campaigns.md](campaigns.md) |
| C3 | POST | `/api/campaigns` | Executive | Create the campaign draft with its editable fields and department/position rows. | [campaigns.md](campaigns.md) |
| C3 | GET | `/api/campaigns/{campaignId}` | Executive | Open the campaign directly and load the saved draft or published configuration. | [campaigns.md](campaigns.md) |
| C3 | PATCH | `/api/campaigns/{campaignId}` | Executive | Save changed details and department/position rows. Keep IDs stable for rows referenced by applications or interview setup. | [campaigns.md](campaigns.md) |
| C3 | POST | `/api/campaigns/{campaignId}/publish` | Executive | Validate the publish form, return field errors on invalid data, or make the campaign public. Preserve the draft on refusal. | [campaigns.md](campaigns.md) |
| C5, C9 | POST | `/api/campaigns/{campaignId}/close` | Executive | Close applications early for the existing campaign. The configured deadline still applies. | [campaigns.md](campaigns.md) |
| C4 | GET | `/api/campaigns/{campaignId}/interview-setup` | Executive | Load eligible interviewers, positions, available slots, room choices, and the campaign duration. | [interview-setup.md](interview-setup.md) |
| C4 | PUT | `/api/campaigns/{campaignId}/interview-setup` | Executive | Save interviewer-to-position mappings, availability, selected rooms, and one duration of 15, 20, or 30 minutes. | [interview-setup.md](interview-setup.md) |
| C5 | GET | `/api/campaigns/{campaignId}/application-slots` | Applicant | Load the selectable club slot IDs for the application form without exposing internal scheduling details. | [interview-setup.md](interview-setup.md) |
| C5 | POST | `/api/campaigns/{campaignId}/applications` | Applicant | Submit student fields, position, motivation, selected slot IDs, and a PDF CV. A duplicate returns 409 with the existing application ID. A closed campaign rejects submission. | [applications.md](applications.md) |
| C6, C7, C11 | GET | `/api/campaigns/{campaignId}/applications` | Executive or Applicant | Executive gets search, filters, sort, pagination, and statistics. Applicant gets only their own rows with confirmed schedule or published result when available. | [applications.md](applications.md) |
| C6, C7, C11 | GET | `/api/applications/{applicationId}` | Executive or owning Applicant | Load an individual application directly. Include screening notes and assessments for Executive only. Show Applicant only their public-facing status and own released data. | [applications.md](applications.md) |
| C7, C10 | GET | `/api/applications/{applicationId}/cv` | Executive or assigned Interviewer | Stream the CV. Interviewers can access it only for an assigned, confirmed interview. | [applications.md](applications.md) |
| C7 | PATCH | `/api/applications/{applicationId}/screening` | Executive | Save an internal note and/or shortlist or reject exactly one application. Refresh the affected rows and statistics. | [applications.md](applications.md) |
| C7 | GET | `/api/campaigns/{campaignId}/applications.csv` | Executive | Export the matching filtered applications across all pages without internal notes. | [applications.md](applications.md) |
| C8, C9 | GET | `/api/campaigns/{campaignId}/schedule` | Executive | Load scheduling inputs, working or saved draft, row status and reasons, and confirmation readiness including blockers. Serve confirmed state after confirmation. | [scheduling.md](scheduling.md) |
| C8 | POST | `/api/campaigns/{campaignId}/schedule/generate` | Executive | Generate a working draft from the requested date, time window, and duration. Return proposed, unassigned, or conflicting rows with reasons where applicable. | [scheduling.md](scheduling.md) |
| C8 | PATCH | `/api/campaigns/{campaignId}/schedule/assignments/{applicationId}` | Executive | Edit, resolve, assign or clear a slot. Recheck eligibility and overlaps, and return all affected rows. | [scheduling.md](scheduling.md) |
| C8 | PUT | `/api/campaigns/{campaignId}/schedule/draft` | Executive | Save the current checked working draft for later continuation. State remains draft. | [scheduling.md](scheduling.md) |
| C8 | GET | `/api/campaigns/{campaignId}/schedule.csv` | Executive | Download the displayed schedule and its status labels. | [scheduling.md](scheduling.md) |
| C9 | POST | `/api/campaigns/{campaignId}/schedule/confirm` | Executive | Recheck the draft before confirming. Return 409 and blocking application IDs or return the confirmed, read-only schedule. | [scheduling.md](scheduling.md) |
| C10 | GET | `/api/me/interviews` | Interviewer | List only assigned, confirmed interviews with associated CV access and assessment state. | [interviews.md](interviews.md) |
| C10 | POST | `/api/interviews/{interviewId}/assessment` | Assigned Interviewer | Submit one assessment after confirmation. Reject a second submission and unauthorized access. | [interviews.md](interviews.md) |
| C11 | PUT | `/api/applications/{applicationId}/result` | Executive | Record a Pass or Fail draft on one application after the required interview workflow. | [results.md](results.md) |
| C11 | POST | `/api/applications/{applicationId}/result/publish` | Executive | Publish the result for that application and create one in-app notification for its owner. A repeated request must not create a duplicate notification. | [results.md](results.md) |
| C11 | GET | `/api/me/notifications` | Applicant | Read only the signed-in applicant's in-app notifications. | [results.md](results.md) |

## Browser and workflow conventions

- Sign-out clears the client session. Preview uses the Executive's current form. The public endpoint exposes only the published campaign.
- Show screened-out applicants their rejected screening status. An assessed, confirmed interview is required to record a final result. Release Pass or Fail per application and create one in-app notification. This contract relies on the rubric and final brief. It does not rely on a separately posted product-owner decision.
- Generate and edit a working schedule revision. Save records the current revision for continuation. Confirm checks the supplied current revision and freezes campaign configuration, interview setup, screening and schedule edits. Results and assessments retain their own rules after confirmation.
- CSV counts and filters operate on the documented data. Keep the Executive's list query in the browser when closing details. The schedule read API supplies readiness and blocker IDs for the confirmation summary.

## Changes

- 2026-11-29 — Proposed and obtained approval for the 29-endpoint inventory.
- 2026-11-29 — Defined the PA3 contract, exact wire shapes, fixture profiles and ordered checker examples.
- 2026-12-03 — Documented the PA4 default seed, Student B's A03, next ID A04, fixed recruitment clock, JWT login and per-file clean-seed checks.
