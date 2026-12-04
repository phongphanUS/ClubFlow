# ClubFlow PA4 backend

## Run the production client

Install the client and server dependencies from the repository root with `npm --prefix client ci` and `npm --prefix server ci --ignore-scripts`. Configure PostgreSQL 17 and `server/.env` using `server/.env.example`. Use a private `JWT_SECRET` and keep `UPLOAD_DIR` outside the frontend build directory. To load demo data, run `npm --prefix server run seed` against a disposable database.

Build with `npm --prefix client run build`, then start Express with `npm --prefix server start` and open the configured port. Express serves `client/dist` and the relative `/api` endpoints on one origin. Direct browser routes use the React entry point. Missing API paths still return JSON 404 responses. For development, `npm --prefix client run dev` proxies to Express on port 3001 by default. Set `CLUBFLOW_API_TARGET` in the Vite process if Express is listening elsewhere.

### Production browser verification

Build the client first, make Playwright available to Node, and set `DATABASE_URL` to a disposable PostgreSQL database with permission to create schemas. Run `node checks/pa4-production-ui.mjs` from the repository root. The script defaults to headless Microsoft Edge. Set `CLUBFLOW_BROWSER_CHANNEL` to use a different installed Playwright browser channel. The test starts Express with a temporary schema and upload directory and exercises the seeded workflow, including an expired JWT and return to the original page after signing in again. [Browser test](checks/pa4-production-ui.mjs)

## R1 verification

On a default reseed, read published CF-2026 as Executive, submit its existing form to Publish with a closing instant equal to its opening instant, and read it again. The campaign example returns a field-specific 400 for `closesAt`. The test also verifies that the published campaign is unchanged and a second create returns 409 `campaign_exists`. [Campaign contract](docs/api/campaigns.md)

The default seed occupies the single campaign slot with a published campaign. The documented API has no transition back to draft. To verify draft preservation, the integration test applies the schema in a disposable PostgreSQL schema, provisions test accounts, and creates the draft over HTTP. Run it with `npm --prefix server test` on Node 22 with `DATABASE_URL` set to a disposable PostgreSQL 17 database. [Campaign tests](server/test/campaigns.test.js)

## Application verification

With Node 22 and a disposable PostgreSQL 17 database, run `npm --prefix server test`. The application cases create a new schema and temporary `UPLOAD_DIR` and start the real Express process. [HTTP tests](server/test/campaigns.test.js)

| Criterion | Evidence |
| --- | --- |
| R2 | Invalid required fields, position, availability and motivation return exact field errors. Closure at `APP_TODAY` takes precedence over duplicate detection. |
| R3 | Student B retains Communications A03 and can create Content A04. Both positions reject repeats with their respective IDs. |
| S4 | Applicant lists and details are owner-scoped and exclude screening notes. CV tests cover missing authentication, applicant refusal, an unassigned interviewer, an assigned interviewer and an Executive. The assigned case provisions confirmed state directly in the disposable database. |
| S5 | Invalid signatures and uploads one byte above 5 MiB leave the database and files intact. A 5 MiB PDF with an unsafe submitted filename survives restart and downloads byte for byte from generated storage. |

On a fresh default seed, the course checker passed 13 applicable examples in a temporary copy of the supplied examples. Its strict-value run passed 11 examples. The successful PDF and CSV examples describe headers and omit inline bodies. Those two pass the standard checker and separate exact byte and header checks. [Application contract](docs/api/applications.md)

## R4 screening and R3 concurrency

`PATCH /api/applications/{applicationId}/screening` requires an Executive. The `R4 screens one application at a time` test verifies that changing A01 leaves A02 and A03 intact. It covers decision-only and note-only writes, concurrent updates, clearing a note, persistence after restart, applicant privacy and unchanged CV bytes. The `R4 screening enforces authentication` test verifies exact 401, 403, 400 and 409 responses and a 404 for an unknown application. The confirmed state for this test is provisioned in the disposable test database. [Screening contract](docs/api/applications.md#patch-apiapplicationsapplicationidscreening) · [HTTP tests](server/test/campaigns.test.js)

`R3 concurrent submissions create one row` sends three simultaneous requests for Student B and Content, observes one 201 and two 409 responses with the winning application ID, and checks for one new file. It then bypasses the HTTP guard with a direct duplicate insert and verifies PostgreSQL rejects it with `23505` on the campaign, owner and position constraint.

For a generated draft, a screening decision updates shortlist eligibility and advances the draft revision in the same transaction. Removing a shortlist drops its draft assignment. Restoring eligibility gives it an unassigned row until generation runs again.

## R5 schedule generation

The Executive can read `GET /api/campaigns/{campaignId}/schedule` and generate or regenerate a working draft with `POST /api/campaigns/{campaignId}/schedule/generate`. The tests cover durations of 15, 20 and 30 minutes, interviewer qualification, overlapping occupancy for applicants, interviewers and rooms, shared availability, and explicit `no_eligible_slot` rows. They also check deterministic assignment order, the draft revision and persistence after restart. [Schedule contract](docs/api/scheduling.md) · [HTTP tests](server/test/campaigns.test.js)

Generation uses the persisted campaign setup. The setup-to-schedule test starts from an empty campaign store with only the account and room catalogs provisioned. It creates a campaign, saves slots then staffing through Executive HTTP requests, publishes, reads the Applicant slot options, submits, shortlists, and generates the expected assignment. The test also verifies persistence, protection of slots referenced by applications, and the different draft outcomes for an identical or changed setup save. [Interview setup contract](docs/api/interview-setup.md) · [HTTP tests](server/test/campaigns.test.js)

## R6 conflict recalculation and R7 confirmation

The R6 HTTP test places overlapping assignments and checks applicant, interviewer and room conflicts and their ordering. It covers invalid placement, stale revisions, clearing with `manually_unassigned`, saving a revision, CSV output, and restart persistence.

The R7 HTTP test verifies blockers for open applications, incomplete screening, unassigned rows and conflicts. It then resolves the draft, confirms twice concurrently, checks stable interview IDs and restart persistence, and verifies that campaign, setup, application, screening and draft writes are blocked. It also exercises the Applicant interview projection and Interviewer CV ownership using a schedule confirmed through HTTP. [Schedule contract](docs/api/scheduling.md) · [HTTP tests](server/test/campaigns.test.js)

## R8 assessments and results

The R8 HTTP test generates and confirms a schedule before assessing it. It verifies that each Interviewer sees only assigned interviews, and that an assessment is accepted once for its assigned confirmed interview, including concurrent requests. It checks invalid feedback and rating, role refusals, and the assessment prerequisite for an Executive result. Two applications from the same Applicant receive independent decisions. Drafts and feedback remain private. Publication persists the result and a single owner notification in one update. Concurrent publication returns the same result, and the assessment, results and notices remain available after restart. [Interview contract](docs/api/interviews.md) · [Results contract](docs/api/results.md) · [HTTP tests](server/test/campaigns.test.js)
