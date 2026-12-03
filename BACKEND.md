# ClubFlow PA4 backend

## R1 verification

On a default reseed, read published CF-2026 as Executive, submit its existing form to Publish with a closing instant equal to its opening instant, and read it again. The campaign example returns a field-specific 400 for `closesAt`. The test also verifies that the published campaign is unchanged and a second create returns 409 `campaign_exists`. [Campaign contract](docs/api/campaigns.md)

The default seed occupies the single campaign slot with a published campaign. The documented API has no transition back to draft. To verify draft preservation, the integration test applies the schema in a disposable PostgreSQL schema, provisions test accounts, and creates the draft over HTTP. Run it with `npm --prefix server test` on Node 22 with `DATABASE_URL` set to a disposable PostgreSQL 17 database. [Campaign tests](server/test/campaigns.test.js)

Rubric R2 covers application submission validation. The campaign suite verifies campaign input validation. Application submission remains a later stage.
