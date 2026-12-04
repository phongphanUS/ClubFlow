# ClubFlow PA4 backend

## Team

| Full name | Student ID |
| --- | --- |
| Phan Tuấn Phong | 24127099 |
| Nguyễn Kim Thiên Phước | 24127510 |

## How to run it

Use Node 22 and PostgreSQL 17. Create an empty, disposable PostgreSQL database and use a database account that can create tables and schemas. Run the tests before seeding. The tests use isolated schemas, temporary upload directories, and process-local signing keys.

```sh
cd server
npm ci --ignore-scripts
cp .env.example .env
# Edit .env to set DATABASE_URL and a private random JWT_SECRET.
npm test
npm run seed
npm start
```

On PowerShell, use `Copy-Item .env.example .env` for the copy step. Run the seed only against a disposable database. It replaces ClubFlow rows and resets the application number. Start-up installs no dependencies and the app and test suite use local services after installation.

| Variable | Marking value or purpose |
| --- | --- |
| `PORT` | Keep `3001` for the examples. Express listens on all interfaces and serves `/api`. |
| `DATABASE_URL` | Replace the placeholder with the connection URI for the disposable PostgreSQL 17 database. This is the server's only database connection setting. |
| `JWT_SECRET` | Supply a strong, private random value. Express exits if it is absent or blank. |
| `UPLOAD_DIR` | Keep `uploads`, relative to `server/` for these commands, or use an absolute path. Place it outside `server/src` and `client/dist`. The process needs read and write access. |
| `APP_TODAY` | Keep `2026-11-02T09:00:00+07:00` for marking. The fixture starts open. The clock governs recruitment dates. JWTs use the real clock. |

From the repository root, rebuild the frontend with `npm --prefix client ci` and `npm --prefix client run build`. Open `http://localhost:3001` after starting Express. Its production entry point serves `client/dist` and the relative `/api` routes on one origin. The grader can serve the same bundle separately and forward `/api` to Express. For a local equivalent, use `npm --prefix client run preview` and open the address printed by Vite. Preview forwards `/api` to `http://127.0.0.1:3001` by default. `CLUBFLOW_API_TARGET` overrides the target in the Vite process. No mock process is needed.

### Replay the contract

Use the course-provided checker. Stop Express, reseed, and restart **before each contract file and before each numbered or lettered check below**. Within one check, send any prerequisite requests in the listed order without reseeding between them. From the root, use the command below, replacing the checker path and filename. Omit `--only` for a separate coverage run from another fresh seed.

```sh
node /path/to/contract-check.mjs --base http://localhost:3001 --repo . --only campaigns.md
```

The last full recorded local replay passed 68/68 examples across 29 endpoints. Fresh-seed strict replays passed 64/64 JSON responses. The four successful PDF and CSV examples pass in standard mode because their response blocks give headers and omit binary or CSV bodies. Check their download headers and bytes separately. [Contract conventions and example order](docs/api/README.md#running-the-contract-examples) · [Recorded verification](AI-LOG.md#2026-12-04--integrate-the-pa3-react-client-with-pa4)

### Production browser verification

Build the client first, make Playwright available to Node, and set `DATABASE_URL` to a disposable PostgreSQL database with permission to create schemas. Run `node checks/pa4-production-ui.mjs` from the repository root. The script defaults to headless Microsoft Edge. Set `CLUBFLOW_BROWSER_CHANNEL` to use a different installed Playwright browser channel. It starts Express with a temporary schema and upload directory and verifies login, application upload and CV access, screening, schedule generation and confirmation, assessment, result release, notification, and expired JWT recovery. For the full marking walk, also follow C1–C11 in the grader's static/proxy setup and stop and restart Express without reseeding to check the data created during the walk. Use the isolated R1 test for creating a draft from an empty campaign store. [Browser test](checks/pa4-production-ui.mjs) · [Frontend routes](FRONTEND.md#routes)

### Grader-style browser rehearsal

Run `npm --prefix client run build` and make Playwright available to Node. Set `DATABASE_URL` to a disposable PostgreSQL 17 database that permits creating schemas. With Node 22, run:

```sh
node checks/pa4-grader-rehearsal.mjs
```

The script starts Vite Preview on one loopback port to serve the production build and proxy `/api` to Express on another. It blocks external browser requests. It first loads the normal seed for the public page and sign-in checks. Since the published seed occupies the single campaign slot, it then switches to an isolated empty campaign schema with only fictional accounts and the room catalog provisioned. The browser creates all campaigns, setup, applications, schedules, assessments and results in that schema through Express. The default seed and API remain unchanged. The script stops Express, starts it on the same schema and upload directory without reseeding, and rotates the test JWT secret to reproduce the marking session check. Set `CLUBFLOW_BROWSER_CHANNEL` to use an installed Playwright browser other than the default Microsoft Edge.

| Check | Observed result |
| --- | --- |
| C1–C2 | The seeded campaign and public position details rendered. Apply redirected to sign-in. A real failed login showed the documented error, and sign-in restored the protected route. Role redirect and sign-out worked. |
| C3–C4 | An Executive created and previewed a draft, saw missing-field, quota, date and overlapping-slot validation, and published the corrected form. The API also rejected incomplete publication with 400 and preserved the draft. Slots, qualifications, availability, both rooms and the 20-minute duration were saved through the UI. |
| C5–C6 | Student A submitted separate PDF applications for Content and Communications. Duplicate submission opened the existing application. A filled form in another tab received the closed-state refusal and kept its input and selected PDF. Student B could access only their own application. |
| C7 | Search, filter, sort, pagination and CSV export worked. The Executive retrieved the exact uploaded PDF bytes and screened each application separately. The private note stayed on its original application. |
| C8–C9 | A narrow draft showed the unassigned reason. Confirmation named outstanding screening and assignment blockers and explained that applications were open. The manual 09:00–09:20 edit displayed applicant, interviewer and room overlaps on both rows. Confirmation returned 409 with both IDs. Resolving and saving allowed confirmation. Campaign and interview setup then rendered read-only. |
| C10–C11 | Both assigned interviewers could open their assigned applicants' CVs. A repeat assessment from a stale browser tab was refused. The two applications progressed independently from private drafts to published Pass and Fail results with one notification per result for the owner. |
| Restart | Without reseeding, the confirmed schedule, screening note, uploaded PDF bytes, assessment, published results and notifications were still available. The old JWT returned 401, the browser showed the sign-in message and a new sign-in restored the requested application. The run had zero browser page errors and zero external page requests. |

This rehearsal used headless Edge on Windows and the grader's static/proxy topology. The course-operated grading container remains unverified. [Rehearsal script](checks/pa4-grader-rehearsal.mjs) · [Recorded output](checks/pa4-grader-rehearsal.txt)

## Demo accounts

These credentials belong to fictional fixtures.

| Name in examples | Role | Email | Password |
| --- | --- | --- | --- |
| `exec` | Executive | `exec@clubflow.test` | `exec-demo` |
| `studentA` | Applicant | `studenta@clubflow.test` | `studenta-demo` |
| `studentB` | Applicant | `studentb@clubflow.test` | `studentb-demo` |
| `int-content` | Interviewer | `content@clubflow.test` | `content-demo` |
| `int-comms` | Interviewer | `comms@clubflow.test` | `comms-demo` |

Numbered demo IDs `1`, `2`, `3`, and `4` also sign in as Executive, Student A, Content Interviewer and Communications Interviewer, respectively. Each uses the same number as its password.

The seed starts with published campaign `CF-2026`. Student A owns submitted Content application `A01` and shortlisted Communications application `A02`. Student B owns rejected Communications application `A03`. The next application is `A04`. The exact Executive-only note on A01 is `Seed screening note for A01.` There are no schedules, assessments, results or notifications on a fresh seed. [Seed and dates](docs/api/README.md#pa4-default-seed)

## Data model

| Table or sequence | Main fields and relationships |
| --- | --- |
| `accounts` | Primary key `id`, display name, unique email and assigned role. |
| `credentials` | Primary key `identifier` for an email or numbered demo login, `account_id` referencing an account, and a salted scrypt `password_hash`. Multiple identifiers can refer to one account. |
| `campaigns` | Primary key `id`. JSONB `details` stores campaign data, department and position IDs, schedule draft and revision, and the locked confirmed assignment map. JSONB `setup` stores the slot duration, available slots, interviewer qualifications and availability, and selected rooms. |
| `rooms` | Primary key `id` and room name. Schedule setup uses catalog room IDs. |
| `applications` | Primary key `id`, foreign keys `campaign_id` and `owner_id`, campaign `position_id`, screening `status`, and private `cv_key`. JSONB `details` stores student fields, availability, motivation, CV display metadata, internal note, assessment, result and notification. `(campaign_id, owner_id, position_id)` is unique. Confirmed interviews reference applications through the campaign's assignment map. |
| `application_number` | Allocates application IDs starting at A04 after reseeding. |

The schema is in [schema.sql](server/src/schema.sql). The [seed](server/src/fixtures.js) applies it and replaces fixture rows in a transaction. The CLI refreshes the fictional preview PDF before that transaction. Older upload files remain in the directory, so use a fresh upload directory when checking for newly written files.

## Rules and checks

Tests listed below live in [campaigns.test.js](server/test/campaigns.test.js) unless linked separately. The linked contract examples contain the complete request bodies, bearer aliases, and expected responses. Execute them in the order named in each row.

| ID | Enforcement | Named test or evidence gap | HTTP replay from a fresh seed |
| --- | --- | --- | --- |
| R1 | [Campaign lifecycle](server/src/campaigns.js), [shared validation](shared/campaigns.mjs) | `R1 incomplete and invalid publication leave the persisted campaign in draft` and `default seed exposes published validation but has no path back to a draft`. | Read CF-2026 as Executive. Send the invalid-date [publish request](docs/api/campaigns.md#post-apicampaignscampaignidpublish) and expect 400 for `closesAt`. Read the campaign again and verify it is unchanged and published. Use the isolated draft replay below to verify draft preservation. |
| R2 | [Submission](server/src/applications.js), [multipart and input validation](server/src/application-upload.js) | `R2 and S5 reject invalid submission fields and PDFs without storage changes`. | Run the R2 curl check below. Separately, follow [Close applications](docs/api/workflow-examples.md#close-applications) and its upload refusal. Expect 409 `applications_closed` and no new application. |
| R3 | [Submission](server/src/applications.js), [unique constraint](server/src/schema.sql) | `R3 S4 S5 persist separate positions and isolate application detail and CVs` and `R3 concurrent submissions create one row and PostgreSQL rejects a duplicate directly`. | Send [Student A's Content upload](docs/api/applications.md#post-apicampaignscampaignidapplications). Expect 409 `duplicate_application` with A01. Send [Student B's Content upload](docs/api/workflow-examples.md#submit-a-valid-pdf-application) next. Expect 201 with A04 alongside A03. Repeat the second request and expect 409 with A04. |
| R4 | [Screening transaction and private fields](server/src/applications.js) | `R4 screens one application at a time and persists private notes and decisions`. | Run the upload and [Screen independently](docs/api/workflow-examples.md#screen-independently). Expect 200 when shortlisting A01 and rejecting A04. A02 stays shortlisted and A01 retains its own note. The [applicant screening request](docs/api/applications.md#patch-apiapplicationsapplicationidscreening) returns 403. |
| R5 | [Generation and eligibility](server/src/scheduling.js), [setup](server/src/interview-setup.js) | `R5 respects configured durations, qualifications, both availabilities and occupied rooms` and `R5 generates deterministic shortlist rows and persists their revision`. | Run [Apply and screen](docs/api/workflow-examples.md#apply-and-screen), [Close applications](docs/api/workflow-examples.md#close-applications), then [Generate a narrow draft](docs/api/workflow-examples.md#generate-a-narrow-draft). Expect A01 proposed, A02 unassigned with `no_eligible_slot`, and neither rejected application in the draft. |
| R6 | [Assignment edits and overlap checks](server/src/scheduling.js) | `R6 recalculates applicant, interviewer and room conflicts across the revisioned draft`. | Run the R5 sequence, then [introduce a conflict](docs/api/workflow-examples.md#generate-a-wider-draft-and-introduce-a-conflict). Both A01 and A02 report the shared-applicant overlap. [Resolve and save](docs/api/workflow-examples.md#resolve-save-and-export-the-schedule) to verify both return to proposed. The named HTTP test also exercises interviewer and room overlaps. |
| R7 | [Confirmation and lock](server/src/scheduling.js), [campaign mutation guard](server/src/campaigns.js) | `R7 blocks incomplete drafts then confirms atomically and locks invalidating writes`. | Run [the workflow through confirmation](docs/api/workflow-examples.md#close-and-schedule), starting with [Apply and screen](docs/api/workflow-examples.md#apply-and-screen). The two blocked confirmations return 409 with the affected IDs. Resolve, save, and [confirm](docs/api/workflow-examples.md#confirm-and-lock-the-schedule). Expect 200 and a confirmed schedule, then 409 on the subsequent screening write. The named test also checks open applications, incomplete screening and the other write locks. |
| R8 | [Assessments, results and notifications](server/src/interview-results.js) | `R8 assessments, independent results and owner notifications require confirmed assignments`. | Run the workflow through confirmation, then [Assess and release](docs/api/workflow-examples.md#assess-and-release). The assigned interviewer creates one assessment (201, then 409). An Executive saves a draft, which is hidden from the applicant, and publishes it. Repeating publication leaves one notification. A02's result stays unchanged. |
| S1 | [Parameterized login query](server/src/auth.js), [scoped queries and input allowlists](server/src/applications.js) | `S1 treats quoted SQL inputs as data and allowlists list and CSV sorting` checks quoted credentials, literal search, invalid filters, rejected SQL sort expressions and valid ordering. | Use the S1 quoted-input and invalid-type checks below. Compare the ordinary Executive list before and after. |
| S2 | [Required environment](server/src/database.js), [startup](server/src/start.js) | [`S2 startup requires JWT_SECRET`](server/test/auth.test.js). This check already passed at its first test commit. | Run the S2 Git and startup commands below. |
| S3 | [Express middleware setup](server/src/start.js), [same-origin and preview setup](client/vite.config.js) | `S3 serves same-origin API data and grants no cross-origin reads or Bearer preflight` checks public and authenticated reads and an OPTIONS request. | Send the S3 origin request below. A real public resource must return 200 without an `Access-Control-Allow-Origin` header. |
| S4 | [Ownership and private projections](server/src/applications.js), [confirmed assignment and notification scope](server/src/interview-results.js) | `S4 keeps screening notes private across draft, confirmation and assessment`, `R3 S4 S5 persist separate positions and isolate application detail and CVs`, `R7 blocks incomplete drafts then confirms atomically and locks invalidating writes`, and the R8 test above. | Run the [application list, detail and CV examples](docs/api/applications.md#get-apicampaignscampaignidapplications) as their named roles. Repeat A01 CV without a token (401). For confirmed assignment checks, first run the ordered workflow through confirmation, then [Read the assigned interview and CV](docs/api/workflow-examples.md#read-the-assigned-interview-and-cv). The matching interviewer can download the PDF. Other interviewers cannot. Use the [cross-role replay](#s4-cross-role-replay) to check that the note remains private through confirmation and assessment. |
| S5 | [Bounded multipart and PDF signature](server/src/application-upload.js), [private storage and serving](server/src/applications.js) | `R2 and S5 reject invalid submission fields and PDFs without storage changes` and `R3 S4 S5 persist separate positions and isolate application detail and CVs`. | Use the S5 curl checks below. A disguised non-PDF and an oversized PDF get 400 and leave storage unchanged. A valid PDF with a path-like name gets 201, `cv.pdf` as display name, and a generated disk name. |

### R1 isolated draft replay

The default seed occupies the single campaign slot. The documented create endpoint returns 409 `campaign_exists`, and no documented transition returns a published campaign to draft. The automated R1 check provisions demo identities in an empty campaign schema, creates the draft through the API, sends the requests below, and verifies the draft again after a restart. Run it from `server/` with `npm test -- --test-name-pattern='^R1 '`.

```http
POST /api/campaigns
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"name":"Draft"}
```

Expect 201, `Location: /api/campaigns/CF-2026`, and `campaign.status: "draft"`.

```http
POST /api/campaigns/CF-2026/publish
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{}
```

Expect 400 `validation_failed` with field errors for `name`, `clubName`, `description`, `instructions`, `opensAt`, `closesAt` and `departments`. Also take the valid publish body from the [campaign contract](docs/api/campaigns.md#post-apicampaignscampaignidpublish), set `closesAt` equal to `opensAt` and the first position's `quota` to null, and expect 400 for both fields. Executive GET `/api/campaigns/CF-2026` must still return the draft. Public GET `/api/campaigns/current` must return `{"campaign":null}`.

### R6 interviewer and room overlaps

From a fresh seed, send the Executive [interview setup PUT](docs/api/interview-setup.md#put-apicampaignscampaignidinterview-setup) with the provided body, adding `P-COMMS` to I01's `positionIds`. Shortlist A01 using the first [screening request](docs/api/workflow-examples.md#screen-independently). Then close applications and send the [wider draft generation request](docs/api/workflow-examples.md#generate-a-wider-draft-and-introduce-a-conflict). Use the revision returned by generation.

```http
PATCH /api/campaigns/CF-2026/schedule/assignments/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"revision":1,"assignment":{"slotId":"S01","interviewerId":"I01","roomId":"R01"}}
```

Expect 200. A01 and A02 both have status `conflict` and name each other for `applicant`, `interviewer` and `room`. Use the next revision from each response for subsequent edits.

### R2 and S5 multipart replays

Use a POSIX shell at the repository root. Sign in using the [login request](docs/api/auth.md#post-apiauthlogin) and put Student B's and Executive's returned tokens in the shell variables `STUDENT_B_TOKEN` and `EXEC_TOKEN`. Run the following function definition in the same shell.

```sh
submit_content() {
  curl -sS -i http://localhost:3001/api/campaigns/CF-2026/applications \
    -H "Authorization: Bearer $STUDENT_B_TOKEN" \
    -F 'studentId=DEMO-B' -F 'email=studentb@clubflow.test' -F 'phone=0900000002' \
    "$@"
}
```

For R2, leave out the student name and put an unknown position and slot in the otherwise valid form. Expect 400 `validation_failed` with `studentName`, `positionId` and `availabilitySlotIds` field errors. Confirm the Executive list still has three rows and the contents of the upload directory are unchanged.

```sh
submit_content -F 'positionId=missing' -F 'availabilitySlotIds=missing' \
  -F 'motivation=I want to write for the club.' \
  -F 'cv=@mock/data/sample-cv.pdf;type=application/pdf'
```

For S5, start from a fresh seed. Create the two temporary files and send the three multipart requests in order. The first two return 400 `validation_failed` with a `cv` field error. Confirm no new row or file after each. The last request returns 201 for A04. Check that the only new disk entry is a generated UUID with a `.pdf` extension.

```sh
scratch=$(mktemp -d)
printf '<html>Not a PDF</html>' > "$scratch/cv.pdf"
node --input-type=module -e 'import {writeFileSync} from "node:fs"; const pdf = Buffer.alloc(5 * 1024 * 1024 + 1); pdf.write("%PDF-"); writeFileSync(process.argv[1], pdf);' "$scratch/oversized.pdf"

submit_pdf() {
  submit_content -F 'studentName=Student B' -F 'positionId=P-CONTENT' \
    -F 'availabilitySlotIds=S01' -F 'motivation=I want to write for the club.' "$@"
}
submit_pdf -F "cv=@$scratch/cv.pdf;type=application/pdf"
submit_pdf -F "cv=@$scratch/oversized.pdf;type=application/pdf"
submit_pdf -F 'cv=@mock/data/sample-cv.pdf;type=application/pdf;filename=../../index.js'
curl --fail -sS -D "$scratch/headers" -o "$scratch/download.pdf" \
  -H "Authorization: Bearer $EXEC_TOKEN" http://localhost:3001/api/applications/A04/cv
cat "$scratch/headers"
cmp mock/data/sample-cv.pdf "$scratch/download.pdf"
```

The authorized download returns 200 and `Content-Type: application/pdf`, with `cv.pdf` as the inline display name. `cmp` should report no differences.

### S1 queries, S2 startup and history, and S3 origin

For S1, send both login requests. The first returns 401 `invalid_credentials`. The second returns 400 `validation_failed` with an `email` field error.

```http
POST /api/auth/login
Content-Type: application/json

{"email":"studenta@clubflow.test","password":"incorrect' password"}
```

```http
POST /api/auth/login
Content-Type: application/json

{"email":{"unexpected":true},"password":"wrong"}
```

Then replay the Executive list with the token obtained in the multipart setup above.

```sh
list=http://localhost:3001/api/campaigns/CF-2026/applications
curl -sS -i -H "Authorization: Bearer $EXEC_TOKEN" "$list"
curl -sS -i -G -H "Authorization: Bearer $EXEC_TOKEN" --data-urlencode "q=O'Brien" "$list"
for key in positionId status sort order page pageSize; do
  curl -sS -i -G -H "Authorization: Bearer $EXEC_TOKEN" --data-urlencode "$key=invalid'value" "$list"
done
curl -sS -i -H "Authorization: Bearer $EXEC_TOKEN" "$list"
```

Expect 200 with zero matches for the literal search and 400 with a field error for each invalid parameter. The normal list still returns the three seeded records. The CSV export shares the allowlisted filter implementation.

For S2, run the commands below from the repository root. The Git commands show candidate filenames and commits across visible refs without printing candidate secret values. Review each candidate privately. The startup command deliberately bypasses loading `server/.env` and must exit 1 with `JWT_SECRET is required`.

```sh
git log --all --format= --name-only -- . ':(glob)**/.env' ':(glob)**/.env.*' | sort -u | grep -E '(^|/)\.env($|\.)'
git log --all --format='%h %s' --no-textconv -G 'postgres(ql)?://[^[:space:]/@]+:[^[:space:]@]+@|JWT_SECRET[[:space:]]*[:=]|BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}' --name-only -- .
env -u JWT_SECRET node server/src/start.js
```

For S3, start Express from the default seed. This request should return 200 and omit `Access-Control-Allow-Origin`.

```sh
curl -sS -i -H 'Origin: http://untrusted.example' http://localhost:3001/api/campaigns/current
```

Reproduce the three dedicated security checks from the repository root with `npm --prefix server test -- --test-name-pattern="^S[134] " test/campaigns.test.js` using a disposable PostgreSQL database in `DATABASE_URL`. On 2026-12-04 all three passed on Node 22.23.5 and PostgreSQL 17.12. The S4 test checks the exact A01 note in the Executive view, scans role-visible responses at three phases, compares allowed CV downloads to the fixture bytes and verifies that an applicant's refused confirmation preserves the draft.

### S4 cross-role replay

Run the list and CV examples before any mutations. Also send the requests below with the indicated role. For the assessment check, first run the [ordered workflow through confirmation](docs/api/workflow-examples.md#apply-and-screen), then send the [assessment body](docs/api/workflow-examples.md#submit-one-assessment) using the Communications Interviewer token. A denied mutation must leave the underlying record unchanged.

| Caller | Request | Expected |
| --- | --- | --- |
| Student B | `GET /api/applications/A01`, then `GET /api/campaigns/CF-2026/applications` | 404 for A01, then 200 with only A03 on the default seed. |
| Student B | `GET /api/applications/A01/cv` | 403. |
| Communications Interviewer | `GET /api/applications/A01` and `GET /api/applications/A01/cv` | 403 for application detail and 404 for the CV. A01 remains inaccessible when assigned to the Content Interviewer. |
| Communications Interviewer | `POST /api/interviews/V-A01/assessment` | 404. The assigned Content Interviewer can send the same request and receive 201. |
| Student A | `PATCH /api/applications/A01/screening`, `PATCH /api/campaigns/CF-2026/schedule/assignments/A01`, `POST /api/campaigns/CF-2026/schedule/confirm`, and `PUT /api/applications/A01/result` | 403 for each, using the valid request bodies from the ordered workflow. |
| Signed out | `GET /api/applications/A01/cv` | 401. |

Repeat the reads available to Student A and both interviewers before confirmation, after confirmation, and after the assigned assessment. Check that applicant detail and lists, assigned interview listings and notifications omit the exact A01 note. The Executive's A01 detail still contains the note.

## Uploads

Applications accept one PDF of at most 5,242,880 bytes. Express checks for `%PDF-` and bounds the multipart body. Accepted files go into `UPLOAD_DIR` under UUID-based names. A suitable submitted PDF name is kept as display metadata. Path-like or unsuitable names become `cv.pdf`. The upload folder is private. Only an Executive or the interviewer assigned to that application's confirmed interview may open its PDF. Applicants can see their own CV metadata. Downloads use `application/pdf` and `Cache-Control: no-store`. File storage is local, so no object-store credentials or `marking.env` are required. [Upload and CV contract](docs/api/applications.md)

## Sign-in

The React auth provider keeps the signed token and identity in memory and tab-scoped `sessionStorage` under `clubflow.session`. This survives reloads in the same tab and avoids keeping the session in persistent browser storage. The client verifies restored sessions with `/api/auth/me`. Sign-out and a protected 401 for the active token clear the session. On a 401 the sign-in screen explains the expiry and preserves the protected return route. Express verifies the HS256 signature and expiration, looks up the account in PostgreSQL and checks its role against the signed identity. The token lifetime is 24 hours. [Client auth provider](client/src/auth.jsx) · [Server authentication](server/src/auth.js)

## Product owner decisions

The workflow follows the final project brief and approved course API contract. It relies on no separately posted product-owner decision. [Workflow conventions](docs/api/README.md#browser-and-workflow-conventions)

## Not done

- The default-seed manual R1 replay checks refusal and unchanged published state. Draft preservation is covered by the isolated R1 HTTP test. The rubric's default-seed replay cannot demonstrate both in the same fixture.
- The S1, S3 and three-phase S4 tests in `c3bf55a` passed on existing behavior. They provide late regression coverage. The S1 inputs are representative. The complete rubric input matrix has no recorded replay. S5 coverage shares test names with R2 and R3.
- The grader-style C1–C11 walk and restart verification passed as recorded above. The combined final clean-copy rehearsal of the full contract, guide and browser walk in the marking environment is still pending.

### Original test files on the current server

On 2026-12-04 we extracted the first Git version of each backend test file. We compared each extracted file's `git hash-object --no-filters` output with its Git blob ID, placed the three copies together one directory below `server/` to preserve their import paths, and ran Node 22's `--test` on those files against the implementation at `d266f9c` and a new PostgreSQL 17 cluster. All 26 passed in 11.85 seconds with zero skips. This checks the rubric's original-file replay separately from the current 44-test suite.

| Original file | Commit | Verified Git blob |
| --- | --- | --- |
| `server/test/foundation.test.js` | `35fa810` | `4eb18883e0dcf0b02a722ae50b913deee9c08b64` |
| `server/test/auth.test.js` | `90b8a82` | `51d619c536df8a471f6dc4f0912385a813e4b2d5` |
| `server/test/campaigns.test.js` | `007eb60` | `9f52507e157d9c7daeaf6f1564b1b25060c7ee7f` |

The late S1, S3 and S4 regressions have their own history at `c3bf55a`. The original-file replay does not change when any test was written.
