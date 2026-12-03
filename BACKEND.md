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
