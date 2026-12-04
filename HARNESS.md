# ClubFlow harness

## Team

| Member | Student ID | Work recorded so far |
| --- | --- | --- |
| Phan Tuấn Phong | 24127099 | PA2 prototype and PA3 API contract, mock, frontend and gates. See `c3acdf1`, `f807725`, `50e6bfe`, `8398267` and `a2ac631`. |
| Nguyễn Kim Thiên Phước | 24127510 | Took over PA4 and PA5. Approved the PA4 seed and directed the API and harness handoff recorded in `680c49e` and `23620da`. |

## Gates

| Gate | Tool | Command from the root | Where it runs | Added in | Failure evidence |
| --- | --- | --- | --- | --- | --- |
| Source formatting | Local Node script | `npm --prefix client run format:check` | Local and Actions | `a2ac631` | Pending |
| Source lint | Local Node script and `node --check` | `npm --prefix client run lint` | Local and Actions | `a2ac631` | Pending |
| Mock HTTP integration | Node test runner | `npm --prefix client test` | Local and Actions | Tests in `50e6bfe`, shared command and Actions in `a2ac631` | Pending |
| Production build | Vite | `npm --prefix client run build` | Local and Actions | Build command in `8398267`, Actions in `a2ac631` | Pending |

GitHub Actions returned four successful PA3 push runs for the commits inspected from `a2ac631` through `ffcdced`. [First successful run](https://github.com/phongphanUS/ClubFlow/actions/runs/46287951920) · [PA3 head run](https://github.com/phongphanUS/ClubFlow/actions/runs/46298389905) · [Recorded local output and CI commands](checks/pa3-ci.md)

## How to run

For the existing gates, use Node 24 to match the current workflow. From a clean checkout, run `npm --prefix client ci` from the root, then run each command above. The workflow runs on pushes, pull requests and manual dispatch. [Actions history](https://github.com/phongphanUS/ClubFlow/actions)

For PA4 use Node 22 and a dedicated PostgreSQL 17 database. Run `npm --prefix server ci --ignore-scripts`, copy `server/.env.example` to `server/.env`, set `DATABASE_URL` and supply a private `JWT_SECRET`. The database user needs permission to create tables and test schemas. The seed replaces ClubFlow fixture rows. Use `npm --prefix server run seed` and `npm --prefix server start` from the repository root.

| Backend gate | Command from the root | Added in | Local evidence on December 3 |
| --- | --- | --- | --- |
| Shared formatter | `npm --prefix server run format:check` | `9af86ca` | Passed for 8 files. Failure evidence pending. |
| Shared lint and syntax checks | `npm --prefix server run lint` | `9af86ca` | Passed for 8 files. Failure evidence pending. |
| PostgreSQL seed integration | `npm --prefix server test` | `35fa810` | Failed before the seed existed. Passed at `403eab5` after a schema syntax correction. |

All three commands are configured in the push workflow at `4176b38`. Local verification used Node 22.23.5 and PostgreSQL 17.12. The clean install, two consecutive seeds and Express JSON 404 smoke check passed. Client format and lint passed for 33 files, mock tests passed 8/8, and Vite built successfully. Remote backend CI, business contract checks and final-tag evidence remain pending.

The expanded integration test in `8ac3bfb` runs the seed command in a disposable schema with a temporary upload directory. It checks campaign state and setup, hashed credentials, application ownership and status, CV filenames and bytes, and A04 allocation after reseeding. It also verifies that a foreign key from an unlisted table blocks the reset while preserving the dependent row. Workflow commit `decd6a0` runs this test against the disposable PostgreSQL 17 service. The job runs the seed through the test only. The workflow YAML, commands and PostgreSQL wiring were checked locally. Remote execution is pending.

Run the manual seed against a disposable development or grading database. Its transaction truncates every row in the listed ClubFlow tables, resets the application sequence and inserts the fixtures. Keep the truncation list explicit. When a future ClubFlow table adds a foreign key to a listed table, decide whether it belongs in the reset and update the same transaction and test. PostgreSQL rejects a reset with an unlisted foreign-key dependency. The preview file is refreshed before the database transaction, so database rollback cannot roll back that file write. Other upload filenames are outside the seed's cleanup scope.

Express startup requires `JWT_SECRET`. The authentication integration suite generates a fresh test-only secret for its spawned server and provisions accounts in a disposable PostgreSQL schema. The existing backend test command discovers this suite automatically.

On December 4, local `npm --prefix server test` at `90b8a82` recorded 19 failures and two passes. The HTTP requests reached Express and received 404 for the missing auth routes. The role-guard test also found the middleware module missing. The existing seed and missing-secret startup checks passed. At `b70c638`, all 21 tests passed on Node 22 and PostgreSQL 17 after a clean `npm ci --ignore-scripts`. The test tree matched the red commit. This evidence covers authentication and role middleware. Resource ownership (S4) remains pending.

The follow-up test commit `6da4bc9` exercised the chained middleware over HTTP using tokens issued by `/api/auth/login`. It verified an executive success, an applicant 403, and 401 responses after a role change or account deletion. All 24 backend tests passed before and after the helper extraction in `3688019`. Node 22.23.5 installed the lockfile with lifecycle scripts disabled and resolved `jsonwebtoken@9.0.3`. Commit `e10328e` added the shared module to both quality gates. This verification was local.

## Rules file timeline

| Date | Commit | Rule change | Reason or evidence |
| --- | --- | --- | --- |
| 2026-11-08 | `c3acdf1` | Added PA2 static prototype scope, domain rules and checks. | The assignment constraints and initial setup are recorded in `brief.md` and the PA2 AI log. |
| 2026-11-08 | `2a07523` | Added staged review, plain HTML/CSS, and the no-JavaScript interaction contract. | The user corrected the assistant for starting setup before review, then requested step-by-step OpenSpec work. See the PA2 AI log and this commit. |
| 2026-11-29 | `7ded8eb` | Moved the active scope to PA3 and required contract approval before mock and client work. | PA3 endpoint inventory review and contract checkpoint. See the PA3 AI log and `f807725`. |
| 2026-12-03 | `23620da` | Added PA4 seed and clock rules, separate red test commits, positive controls, and review of the `server/test` diff. | The PA4 test-first rubric and the approved seed and contract handoff in `680c49e`. See the PA4 AI log. |

## Self-review

| Milestone | What happened and which check caught it | Correction and rule |
| --- | --- | --- |
| PA2 | The assistant began setup before the user authorized implementation. The user caught it and requested staged work. See the PA2 AI log entry about starting setup prematurely. | `2a07523` recorded the agreed scope and introduced rules for stage-by-stage user review. |
| PA3 | Browser checks found a clipped skip link and a stale general validation message after field correction. See the PA3 AI log entry covering the remaining groups. | `ff85117` corrected the focus and form feedback. The existing visible-focus and form feedback conventions covered the defects. |
| PA3 | Preview showed a wrong-role URL remaining active and a too-short scheduling window reaching the mock. See the PA3 UI follow-up evidence. | `3505573` corrected the role redirect and blocked the invalid window at the form. The existing role and form-validation rules already covered these cases. |

Automated-gate incident evidence is pending. [AI log](AI-LOG.md) · [PA3 browser follow-up](checks/pa3-ui-followup.json)

## Human gates

The team reviews changes before a push or submission. PA3 records that the repository was created and pushed after user approval. The PA4 handoff records the user's approval of the seed choices and the instruction to stop at the documentation commits. Record the person and evidence for any later shared database reset, schedule confirmation or result publication used as human-gate evidence. [Project rules](AGENTS.md) · [AI log](AI-LOG.md)

## What we would change

Set up the same local and push-based gates at the first milestone, so observations such as the PA2 review corrections have a commit and a reproducible check from the day they occur.

## PA4 R1 reporting gap

The R1 test creates its draft over HTTP in an otherwise empty campaign schema with test accounts. It verifies that invalid publication leaves the draft intact across a restart. The default-seed test verifies that invalid publication leaves `CF-2026` published and a second create returns `campaign_exists`. The documented API has no transition from published to draft. [Backend verification](BACKEND.md)

The campaign HTTP suite failed 5/5 at `007eb60` on missing routes and passed 5/5 with the implementation at `2946a4e`. All 29 backend and eight PA3 mock tests passed locally. Both format and lint gates and the PA3 build passed. The course checker passed 8/8 campaign examples with `--strict-values` from a fresh seed. This verification covers campaign input validation. Rubric R2 covers application submission and remains pending.

The application HTTP cases failed on missing routes at `eddc9ba` and passed at `c01a3b7`. The encoded-ID assertion at `0b366ae` caught an Express 500 where the contract requires 400. Commit `1f88739` corrected that response after authentication and authorization. The final run passed 31 backend checks and eight PA3 mock tests. Both format and lint gates and the PA3 build passed locally. The strict checker passed 11 applicable status and value examples. The standard checker passed all 13 applicable examples, including two downloads verified separately for exact bytes and headers. [Application evidence](BACKEND.md)

At `15ef683` both R4 HTTP tests failed on the missing screening route. The new R3 regression already passed and confirmed the PostgreSQL unique constraint. At `e0d27c8` all three tests passed with the same assertions. The full local run passed 34 backend checks and eight PA3 mock tests, both format and lint gates, and the PA3 build. On a default reseed the course checker passed 16 applicable examples in standard mode and 14 in strict-value mode, including all three screening examples in both modes. The two successful PDF and CSV examples ran in standard mode. [Screening evidence](BACKEND.md#r4-screening-and-r3-concurrency)

The approved fast-forward advanced `origin/master` from `ffcdced` to `e12e808`. GitHub Actions run `47180511014` completed successfully. The `gates` job passed the locked client install, format, lint, PA3 mock tests and production build. The `backend` job passed PostgreSQL 17 startup, the locked Node 22 install, format, lint and integration tests. [Checkpoint run](https://github.com/phongphanUS/ClubFlow/actions/runs/47180511014)

The R5 tests failed with 404 on missing schedule routes at `b4f76bd` and passed at `0647208`. The local Node 22 and PostgreSQL 17 run passed all 36 backend checks and eight PA3 mock tests. Both format and lint gates and the production build passed. The strict course checker passed two scheduling examples and all eight applicable workflow requests, including both generation examples. The two files replayed from fresh seed state in temporary copies. The checkpoint Actions run predates R5. [R5 evidence](BACKEND.md#r5-schedule-generation)

Both interview-setup HTTP tests failed with 404 at `379e42f` and passed at `0579eda`. The setup-to-generation test writes all setup through HTTP, using an isolated schema with only accounts and a room catalog provisioned. Local checks passed 38 backend tests, eight PA3 mock tests, both format and lint gates and the PA3 production build. The strict checker passed all three interview-setup examples against a fresh PA4 seed. The current PA3 mock also passed all 67 examples from the PA3 baseline. [Setup verification](BACKEND.md#r5-schedule-generation)

At `763c463`, the R6 and R7 HTTP tests failed because the draft edit and confirmation routes were missing. Both passed with the same assertions at `246bddc`. The local run passed 40 backend checks, eight PA3 mock checks, both format and lint gates, and the PA3 build. The strict checker passed all six scheduling examples and 15 workflow examples through confirmation. Standard mode passed all 16 workflow examples in that scope, and the confirmed CSV headers and exact bytes passed a separate check. Each replay used a fresh seed. [R6 and R7 verification](BACKEND.md#r6-conflict-recalculation-and-r7-confirmation)

At `ee993a8`, the R8 workflow test reached Express and received 404 on the missing interviewer listing. It passed with the same assertions at `e4e4c3e`. The local run passed 41 backend checks, eight PA3 mock checks, both format and lint gates, and the PA3 build. The standard contract checker passed all 68 examples and covered 29 endpoints. Per-file strict replays from fresh seeds passed 64 JSON examples, including both interview examples, all three result examples and 26 workflow examples. Four successful binary or CSV responses ran in standard mode. [R8 verification](BACKEND.md#r8-assessments-and-results)

The production browser check in `d513fe6` initially received 404 when opening the React entry point on Express. Commits `07eee49` and `92d17f7` serve the production bundle and explain expired sessions. The same browser check passed with Playwright 1.65.2 and headless Edge against Express and a disposable PostgreSQL 17 schema. It verified login, application upload and CV bytes, screening, schedule generation and confirmation, assessment, result publication, notifications, and a real expired-JWT refusal followed by sign-in recovery. The local backend suite passed 41/41, PA3 mock tests passed 8/8, format and lint passed, and the production build succeeded. The standard contract checker passed 68/68 and all 29 endpoints. The fresh-seed strict checks passed 64/64 JSON examples. [Browser verification](BACKEND.md#production-browser-verification)
