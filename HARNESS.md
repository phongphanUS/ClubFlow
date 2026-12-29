# ClubFlow harness

## Team

| Member | Student ID | Work recorded so far |
| --- | --- | --- |
| Phan Tuấn Phong | 24127099 | PA2 prototype and PA3 API contract, mock, frontend and gates. See `c3acdf1`, `f807725`, `50e6bfe`, `8398267` and `a2ac631`. |
| Nguyễn Kim Thiên Phước | 24127510 | PA4 API, Express/PostgreSQL implementation, security and production React integration. PA5 gate verification and dossier. See `680c49e`, `b70c638`, `e4e4c3e`, `07eee49` and the PA5 AI log. |

## Gates

All seven commands run locally and on every push in [ClubFlow checks](.github/workflows/clubflow-checks.yml). The workflow also runs on pull requests and manual dispatch.

| Gate | Tool and check | Command from the root | Local and CI job | Added in | Verified failure and recovery |
| --- | --- | --- | --- | --- | --- |
| Client format | Shared Node quality script checks indentation, trailing whitespace and the final newline. | `npm --prefix client run format:check` | Node 24, `gates` | `a2ac631` | Controlled challenge at the candidate source snapshot. Trailing whitespace in `client/src/api.js` produced exit 1. Restoring the file returned exit 0. |
| Client lint | Shared Node quality script checks module syntax, JSON and browser import boundaries. | `npm --prefix client run lint` | Node 24, `gates` | `a2ac631` | Controlled challenge at the candidate source snapshot. Invalid JavaScript in `client/src/api.js` produced exit 1. Restoration returned exit 0. |
| PA3 mock HTTP integration | Node test runner exercises fixture modes, role access, downloads and the recruitment workflow. | `npm --prefix client test` | Node 24, `gates` | Tests in `50e6bfe`, command and CI in `a2ac631` | Controlled challenge at the candidate source snapshot. An intentional error in the mock test module produced exit 1. The restored suite passed 8/8. |
| Production build | Vite compiles the React and JSX sources into the browser bundle. | `npm --prefix client run build` | Node 24, `gates` | Build in `8398267`, CI in `a2ac631` | Controlled challenge at the candidate source snapshot. Invalid JSX module syntax in `client/src/main.jsx` failed the transform. The restored build passed. |
| Backend format | Shared Node quality script checks server, test and shared source formatting. | `npm --prefix server run format:check` | Node 22, `backend` | `9af86ca`, CI in `4176b38` | Controlled challenge at the candidate source snapshot. Trailing whitespace in `server/src/database.js` produced exit 1. Restoration returned exit 0. |
| Backend lint | Shared Node quality script checks server JavaScript syntax and JSON. | `npm --prefix server run lint` | Node 22, `backend` | `9af86ca`, CI in `4176b38` | Controlled challenge at the candidate source snapshot. Invalid JavaScript in `server/src/database.js` produced exit 1. Restoration returned exit 0. |
| Backend HTTP and PostgreSQL integration | Node test runner exercises seeded data, auth, lifecycle rules, upload and interview access against Express and PostgreSQL 17. | `npm --prefix server test` | Node 22 and PostgreSQL 17, `backend` | Seed test in `35fa810`, command in `9af86ca`, CI in `4176b38` | Actual application regression. The malformed-ID check in `0b366ae` expected 400 and got 500. `1f88739` fixed it without touching `server/test`. See Self-review. |

The controlled challenges were run during this audit on an isolated source copy. The changes were restored and each command rerun. They show that the gates can fail. A historical project failure is verified for the backend integration gate. Sources for historical failures of the other six gates remain unverified. [Candidate gate transcript](checks/gates-candidate.txt) · [Historical replay and controlled challenges](checks/gates-failure-replay.txt)

### Verified CI

| Milestone | Pushed commit | Verified run and jobs |
| --- | --- | --- |
| PA3 initial gates | `a2ac631` | [Run 46287951920](https://github.com/phongphanUS/ClubFlow/actions/runs/46287951920). The `gates` job passed. |
| PA3 handoff | `ffcdced` | [Run 46298389905](https://github.com/phongphanUS/ClubFlow/actions/runs/46298389905). The `gates` job passed. |
| PA4 screening checkpoint | `e12e808` | [Run 47180511014](https://github.com/phongphanUS/ClubFlow/actions/runs/47180511014). Both the `gates` and `backend` jobs passed. |

The Actions connector returned no push runs for `0b366ae`, `1f88739`, or pre-audit `e61a456`. The Actions connector reported `e12e808` as remote `master`. The inspected runs are green. A red Actions run has yet to be verified. The Actions page timed out during the screenshot attempt, so `checks/ci-runs.png` remains pending. [Actions history](https://github.com/phongphanUS/ClubFlow/actions) · [PA3 run notes](checks/pa3-ci.md)

## How to run

From a fresh copy, use Node 24 for the client. From the repository root, run:

```sh
npm --prefix client ci
npm --prefix client run format:check
npm --prefix client run lint
npm --prefix client test
npm --prefix client run build
```

Switch to Node 22 for the backend and start a disposable PostgreSQL 17 database. Use a database user that can create test schemas. Copy `server/.env.example` to `server/.env` and set `DATABASE_URL`. For the tests, a shell-provided `DATABASE_URL` works as well. The test suite sets process-local secrets for its Express children. For manual startup or grading, supply a private `JWT_SECRET` and keep the example `PORT`, `UPLOAD_DIR`, and `APP_TODAY` unless using a different disposable port or directory.

```sh
npm --prefix server ci --ignore-scripts
npm --prefix server run format:check
npm --prefix server run lint
npm --prefix server test
```

The backend test gate starts from an empty database and creates fixtures in disposable schemas and upload directories. The seed CLI test in `8ac3bfb` also covers repeatability and an unlisted foreign-key dependency. The tracked workflow runs this isolated test at `decd6a0`. For manual API replays, see [BACKEND.md](BACKEND.md#how-to-run-it). Reseeding replaces the listed ClubFlow rows and refreshes the preview file. Use a disposable database and upload directory.

The candidate transcript records the commands on a fresh export of tracked source with a cache populated from the lockfile tarballs. A fresh copy of the agreed `final` commit and `checks/gates-final.txt` are still required for submission. [Candidate transcript](checks/gates-candidate.txt) · [Actions history](https://github.com/phongphanUS/ClubFlow/actions)

## Rules file timeline

| Date | Commit | Rule change | Reason or evidence |
| --- | --- | --- | --- |
| 2026-11-08 | `c3acdf1` | Added PA2 static prototype scope, domain rules and checks. | The assignment constraints and initial setup are recorded in `brief.md` and the PA2 AI log. |
| 2026-11-08 | `2a07523` | Added staged review, plain HTML/CSS, and the no-JavaScript interaction contract. | The user corrected the assistant for starting setup before review, then requested step-by-step OpenSpec work. See the PA2 AI log and this commit. |
| 2026-11-29 | `7ded8eb` | Moved the active scope to PA3 and required contract approval before mock and client work. | PA3 endpoint inventory review and contract checkpoint. See the PA3 AI log and `f807725`. |
| 2026-12-03 | `23620da` | Added PA4 seed and clock rules, separate red test commits, positive controls, and review of the `server/test` diff. | The PA4 test-first rubric and the approved seed and contract handoff in `680c49e`. See the PA4 AI log. |
| 2026-12-04 | `995b1ac` | Aligned the Node versions and local gate commands with both Actions jobs. | The PA5 dossier audit compared the working gate commands with the workflow. |

## Self-review

| Milestone | What the assistant produced and what caught it | Fix and applicable rule |
| --- | --- | --- |
| PA2 | The assistant initialized Git and wrote initial rules and notes in `c3acdf1` before the user authorized implementation. The user stopped the work and requested review between stages. | `2a07523` recorded the staged approval rule. The user's correction is quoted in the [PA2 AI log](AI-LOG.md). |
| PA3 | The integrated browser check found a clipped keyboard skip link and a general validation error that remained after the last field error was corrected. | `ff85117` corrected focus and cleared stale feedback. Existing visible-focus and form-feedback conventions already covered the defects. [Browser handoff](checks/pa3-acceptance.md) |
| PA3 | Vite Preview showed an Applicant stranded on an Executive URL and a schedule window shorter than one slot being sent to the mock. | `3505573` returned signed-in users to the correct home and validated the window before sending. The existing role and form-validation rules covered both. [UI follow-up](checks/pa3-ui-followup.json) |
| PA4 | The application router introduced in `c01a3b7` let an Express URI decoding error for an authenticated `GET /api/applications/%ZZ` become 500. The local backend integration gate, `npm --prefix server test`, caught it in `R2 and S5 reject invalid submission fields and PDFs without storage changes`. `0b366ae` adds the assertion for 400 and the exact `applicationId` error. | `1f88739` handles the decode error after auth and role checks. The test diff between red and green is empty. A targeted replay on both original commits reproduced 500 versus 400 on red and passed on green. The existing contract validation and auth-order rules in `23620da` apply. [Command output](checks/gates-failure-replay.txt) · [Application AI log](AI-LOG.md#2026-12-04--implement-application-submission-and-access) |

## Human gates

| Action or decision | Who reviewed or performed it | Record and limit |
| --- | --- | --- |
| PA2 and PA3 self-assessment totals and local archive scope | The milestone user chose 91/100 for PA2 and 90/100 for PA3. The assistant prepared and checked local archive candidates after approval. | `3d3d6f2` and `d441d9d` record the approved scores under the PA2/PA3 maintainer's Git identity. The AI log records local archive work. These are decisions the human kept. They do not establish a Classroom upload. |
| PA3 GitHub creation and push | The PA3 user gave approval. The assistant created the private repository and pushed the existing history. | [PA3 AI-log entry](AI-LOG.md#2026-11-29--continue-the-remaining-pa3-groups) and [first green run](https://github.com/phongphanUS/ClubFlow/actions/runs/46287951920). The log identifies the approval by user role. |
| PA4 seed and contract approval | The PA4 user chose A03 for Student B, A04 as the next ID, and the fixed clock, and scoped draft verification separately. The assistant committed the contract and rules after approval. | `680c49e` and `23620da`, under the PA4 maintainer's Git identity. This authorizes fixture design and disposable testing. |
| PA4 checkpoint push | The PA4 user retained the release decision and authorized only `e12e808` if remote HEAD matched. The assistant checked the remote, fast-forwarded `origin/master`, and verified both jobs. | `5bdb708` records the authorization and its execution. [Checkpoint log](AI-LOG.md#2026-12-04--verify-the-approved-github-checkpoint) · [Run](https://github.com/phongphanUS/ClubFlow/actions/runs/47180511014) |
| Database reset, schedule confirmation, result release and CV handling | The assistant ran these operations only in verified disposable test and demo contexts. Executive or applicant demo identities are fixture roles. | [Seed test](server/test/foundation.test.js) · [Production browser check](checks/pa4-production-ui.mjs). No shared database reset, live schedule or result approval, or real CV upload is evidenced. |
| Final tag, package and delivery | Pending team decision and execution. No approval is recorded for this dossier stage. | [Project rules](AGENTS.md#checks-and-delivery) and the dated PA5 AI-log entry. |

The team retained decisions about marks, fixture policy and the checkpoint release. The record does not identify an implementation task retained because a team member did not yet understand it. A targeted tracked-history scan found `server/.env.example`, with placeholders and marking defaults, and no committed private-key patterns, actual `.env` files or runtime uploads. [Project rules](AGENTS.md#server-invariants)

## What we would change

We would set up the automated test gate first, run the same command locally and on every push, and save the first observed failure with its fix commit. That would give regressions such as the encoded-ID response a reproducible record while the implementation context is still fresh.

## PA4 verification by stage

The seed test in `35fa810` preceded the CLI and schema in `403eab5`. The local PostgreSQL check also caught malformed SQL in the first ID default attempt before the implementation was committed. The isolated repeatability and foreign-key checks were added in `8ac3bfb`. [Foundation AI log](AI-LOG.md#2026-12-03--build-and-verify-the-backend-foundation)

At `90b8a82`, the local backend gate had 19 failures and two passes on the first authentication cases. Login and identity requests reached Express and returned 404, and the role middleware module was absent. The seed and missing-secret cases already passed. `b70c638` passed all 21 cases with the same tests. The later middleware-composition checks at `6da4bc9` passed before and after the shared-helper extraction at `3688019`. [Authentication AI log](AI-LOG.md#2026-12-04--implement-authentication-and-reusable-role-authorization)

The R1 test creates its draft over HTTP in an otherwise empty campaign schema with test accounts. It verifies that invalid publication leaves the draft intact across a restart. The default-seed test verifies that invalid publication leaves `CF-2026` published and a second create returns `campaign_exists`. The documented API has no transition from published to draft. [Backend verification](BACKEND.md)

The campaign HTTP suite failed 5/5 at `007eb60` on missing routes and passed 5/5 with the implementation at `2946a4e`. All 29 backend and eight PA3 mock tests passed locally. Both format and lint gates and the PA3 build passed. The course checker passed 8/8 campaign examples with `--strict-values` from a fresh seed. This verification covers campaign input validation. R2 application submission was verified in the following stage.

The application HTTP cases failed on missing routes at `eddc9ba` and passed at `c01a3b7`. The encoded-ID assertion at `0b366ae` caught an Express 500 where the contract requires 400. Commit `1f88739` corrected that response after authentication and authorization. The final run passed 31 backend checks and eight PA3 mock tests. Both format and lint gates and the PA3 build passed locally. The strict checker passed 11 applicable status and value examples. The standard checker passed all 13 applicable examples, including two downloads verified separately for exact bytes and headers. [Application evidence](BACKEND.md)

At `15ef683` both R4 HTTP tests failed on the missing screening route. The new R3 regression already passed and confirmed the PostgreSQL unique constraint. At `e0d27c8` all three tests passed with the same assertions. The full local run passed 34 backend checks and eight PA3 mock tests, both format and lint gates, and the PA3 build. On a default reseed the course checker passed 16 applicable examples in standard mode and 14 in strict-value mode, including all three screening examples in both modes. The two successful PDF and CSV examples ran in standard mode. [Screening evidence](BACKEND.md#rules-and-checks)

The approved fast-forward advanced `origin/master` from `ffcdced` to `e12e808`. GitHub Actions run `47180511014` completed successfully. The `gates` job passed the locked client install, format, lint, PA3 mock tests and production build. The `backend` job passed PostgreSQL 17 startup, the locked Node 22 install, format, lint and integration tests. [Checkpoint run](https://github.com/phongphanUS/ClubFlow/actions/runs/47180511014)

The R5 tests failed with 404 on missing schedule routes at `b4f76bd` and passed at `0647208`. The local Node 22 and PostgreSQL 17 run passed all 36 backend checks and eight PA3 mock tests. Both format and lint gates and the production build passed. The strict course checker passed two scheduling examples and all eight applicable workflow requests, including both generation examples. The two files replayed from fresh seed state in temporary copies. The checkpoint Actions run predates R5. [R5 evidence](BACKEND.md#rules-and-checks)

Both interview-setup HTTP tests failed with 404 at `379e42f` and passed at `0579eda`. The setup-to-generation test writes all setup through HTTP, using an isolated schema with only accounts and a room catalog provisioned. Local checks passed 38 backend tests, eight PA3 mock tests, both format and lint gates and the PA3 production build. The strict checker passed all three interview-setup examples against a fresh PA4 seed. The current PA3 mock also passed all 67 examples from the PA3 baseline. [Setup verification](BACKEND.md#rules-and-checks)

At `763c463`, the R6 and R7 HTTP tests failed because the draft edit and confirmation routes were missing. Both passed with the same assertions at `246bddc`. The local run passed 40 backend checks, eight PA3 mock checks, both format and lint gates, and the PA3 build. The strict checker passed all six scheduling examples and 15 workflow examples through confirmation. Standard mode passed all 16 workflow examples in that scope, and the confirmed CSV headers and exact bytes passed a separate check. Each replay used a fresh seed. [R6 and R7 verification](BACKEND.md#rules-and-checks)

At `ee993a8`, the R8 workflow test reached Express and received 404 on the missing interviewer listing. It passed with the same assertions at `e4e4c3e`. The local run passed 41 backend checks, eight PA3 mock checks, both format and lint gates, and the PA3 build. The standard contract checker passed all 68 examples and covered 29 endpoints. Per-file strict replays from fresh seeds passed 64 JSON examples, including both interview examples, all three result examples and 26 workflow examples. Four successful binary or CSV responses ran in standard mode. [R8 verification](BACKEND.md#rules-and-checks)

The production browser check in `d513fe6` initially received 404 when opening the React entry point on Express. Commits `07eee49` and `92d17f7` serve the production bundle and explain expired sessions. The same browser check passed with Playwright 1.65.2 and headless Edge against Express and a disposable PostgreSQL 17 schema. It verified login, application upload and CV bytes, screening, schedule generation and confirmation, assessment, result publication, notifications, and a real expired-JWT refusal followed by sign-in recovery. The local backend suite passed 41/41, PA3 mock tests passed 8/8, format and lint passed, and the production build succeeded. The standard contract checker passed 68/68 and all 29 endpoints. The fresh-seed strict checks passed 64/64 JSON examples. [Browser verification](BACKEND.md#production-browser-verification)

### Grader-style PA4 browser rehearsal

The check in `c0433d3` passed against the production React build served by Vite Preview on a separate loopback port from Express. PostgreSQL 17.12 ran in a disposable cluster. The default seed supplied the initial public campaign and sign-in checks. A second schema with only fictional identities and rooms supplied the empty state needed to create a new campaign. All workflow data in the second schema was created through Express using the browser. The rehearsal passed all 14 checkpoints across C1–C11, including visible field errors, three overlap types, four confirmation blocker types, both final outcomes and a restart without reseeding. Rotating the test JWT secret reproduced the grader-style 401 and sign-in recovery. The checks were local and no remote browser run is claimed. [Run output](checks/pa4-grader-rehearsal.txt) · [Grading guide](BACKEND.md#grader-style-browser-rehearsal)

### Archived AI logs

On 2026-12-04 we read the two team-supplied archives without running their contents. We compared each milestone log with the current root log after converting CRLF to LF. All other bytes had to match from the first byte through the last line of the archived log.

| Archive | SHA-256 of supplied ZIP | Archived log | Result |
| --- | --- | --- | --- |
| PA2.zip | `6e391c3536217639f91604fdc8dcacec8d5b5d7cbdd88e59c011a16e6f4be256` | `PA2/AI-LOG.md`, 229 lines | Matches the log at `3a9ee0d` and the current prefix. |
| PA3.zip | `a150c041263ef5eedd382c3604f2f13558be6bab735f6921daf32b7e6f708e0d` | `WAD-PA/AI-LOG.md`, 346 lines | The first 338 lines match `ffcdced`. The archive's separate child commit `bbebfed` contains one further entry on workspace cleanup and log exports. Its Git log blob `52f6a6bd1fb8b36231aad71bd4bc09f3fdb6fc7f` matches the archived file. Restoration in `a7d3275` makes all 346 lines a prefix of today's log. |

Git records 44 changes to the log through `d266f9c`, spanning both members' Git identities. Three spot checks connect the entries to concrete work. The PA2 staged-review correction appears in `2a07523`. The PA3 role redirect and schedule-window fix appears in `3505573`. The PA4 authentication review produced the middleware composition test at `6da4bc9` and the removal of the mock runtime dependency at `3688019`. The older PA2 log identifies its reconstructed planning entries. Archive contents establish what was supplied for comparison. Classroom receipt and the final PA4 archive are outside this check.

### Fresh-clone score review

At `01cac88`, a fresh local clone passed both offline locked installs and all seven documented gates. The client used Node 24.11.1 and passed 8/8 mock tests. The backend used Node 22.23.5 and disposable PostgreSQL 17 and passed 44/44 with zero skips. The production build and both projects' formatting and lint checks passed. The transcript contains the command outputs and exit codes. [Fresh-clone gate output](checks/gates-score-review.txt)

The preceding local attempt passed 43/44 backend tests. The R5 fixture reported `ENOENT` while copying the tracked sample PDF into a temporary upload directory before the scheduling assertion. npm also reported using Node 24 for the backend install. The successful retry explicitly launched npm with Node 22 and used a dedicated temporary directory. The trace cannot identify which path disappeared or establish the cause. No application, test or CI change intervened. The inspected Actions runs across PA3 and PA4 are green. A red Actions run, its screenshot and the final-tag transcript remain outstanding.

### Pre-submission verification

The team selected 91/100 for each assessment. A clean checkout at `085312f` passed seven local gates, 44 backend tests, eight client tests and the complete 68-example standard contract replay. Each of the eight example files also passed independently after reseeding and restarting Express. The authenticated Actions history showed five successful runs spanning PA3 and PA4. The newest remote run is the earlier checkpoint at `e12e808`. The screenshot requirement for a genuine red run remains unmet. Final-tag evidence awaits the team's release decision. [Candidate transcript](checks/pre-submission-replay.txt) · [All workflows](checks/ci-runs.png) · [PA4 checkpoint jobs](checks/ci-pa4-checkpoint.png)

## PA6 supplementary human-task evidence — 29 December 2026

For W4.3, the team has now authorized a [dated supplementary confirmation](docs/pa6-workflow-evidence.md) of the UI rehearsal and oral preparation personally performed by Phước and Phong. It separates their actions and understanding from Codex's instructions, checklist updates, persistence checks and automated browser work. This is a later PA6 record, not evidence that a Tool: none entry existed in the original PA4 history. Earlier dossier statements describe what was known at their own dates and are retained.

The source remains the behavior released at `30870f0`; `final` must stay on that commit. This documentation update is independently committed and requires CI on its new SHA. The proposed PA6 total remains 98, with W1.3 Partial 2/4; the supplementary record does not guarantee an examiner's score.
