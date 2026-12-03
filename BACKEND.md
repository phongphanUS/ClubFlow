# ClubFlow PA4 backend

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

Screening integration with a working schedule draft remains pending. Scheduling will need to update shortlist eligibility, draft revision and blockers in the same transaction as a screening decision.
