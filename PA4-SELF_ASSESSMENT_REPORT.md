# Self-assessment — PA4

Draft for team review. The score reflects evidence available through the local grader-style rehearsal and subsequent security regressions.

Submitted by:

- 24127099 — Phan Tuấn Phong
- 24127510 — Nguyễn Kim Thiên Phước

**Proposed total: 91 / 100**

| Criterion | Maximum | Claimed | Evidence and limits |
| --- | ---: | ---: | --- |
| 1. The contract, served | 15 | 14 | The recorded checker run passed 68/68 examples across all 29 endpoints. Independent strict runs passed 64 JSON examples. PDF and CSV were checked in standard mode with targeted download tests. Contract changes precede implementation at `680c49e`. The clean checkout at `085312f` also passed all 68 examples together and independently by file. [Transcript](checks/pre-submission-replay.txt) [Contract](docs/api/README.md) · [Run record](HARNESS.md) |
| 2. The rules R1–R8 | 15 | 14 | Named HTTP tests exercise each recruitment rule, including per-position uniqueness, conflict recalculation, schedule locking and publication. The default published seed cannot demonstrate R1 draft preservation. The isolated R1 test creates a draft through HTTP and verifies its state after restart. [Rules and checks](BACKEND.md#rules-and-checks) · [HTTP tests](server/test/campaigns.test.js) |
| 3. The whole flow on the real API | 10 | 10 | The production static/proxy rehearsal passed all C1–C11 checks, including visible refusal reasons, both independent results and persistence after restarting Express. The run used local headless Edge. The course-operated grading environment remains unverified. [Browser rehearsal](BACKEND.md#grader-style-browser-rehearsal) · [Console results](checks/pa4-grader-rehearsal.txt) |
| 4. Structure, database and seed | 5 | 5 | Express separates authentication, route groups and database access. The PostgreSQL schema is tracked and the database connection uses `DATABASE_URL`. `35fa810` precedes the seed implementation in `403eab5`. `8ac3bfb` expands CLI verification to empty and reseeded state and checks credentials, application IDs and exact PDF bytes. [Schema](server/src/schema.sql) · [Seed test](server/test/foundation.test.js) |
| 5. Sign-in, JWT and roles | 10 | 9 | Real HTTP tests cover demo roles, failed login equivalence, expiry, signature, modified payloads, unsigned tokens and session identity. Role changes and deletions invalidate issued tokens. The guide explains tab storage and sign-out. The dedicated token matrix exercises `/api/auth/me` and shared middleware. An exhaustive replay of the matrix against every protected endpoint is unrecorded. [Auth tests](server/test/auth.test.js) · [Sign-in](BACKEND.md#sign-in) |
| 6. The five security flaws S1–S5 | 15 | 14 | S1 uses parameterized SQL and allowlisted application filters. S2 has a missing-secret startup check and a targeted history scan. S3 uses same-origin API calls and no CORS middleware. S4 and S5 tests cover cross-role ownership and PDF validation, safe names and file contents. Late HTTP tests at `c3bf55a` verify literal quoted input, sort and filter restrictions, cross-origin headers, per-phase note privacy and confirmed CV access. One point is reserved for the rubric's full S1 input matrix. [Security replays and code links](BACKEND.md#rules-and-checks) |
| 7. Tests | 10 | 8 | The local suite passed 44/44 on Node 22 and PostgreSQL 17. Test commits such as `007eb60`, `763c463` and `ee993a8` preceded their fixes. The dedicated S1, S3 and three-phase S4 tests at `c3bf55a` arrived after implementation. S2 already passed when introduced. S5 shares its test names with recruitment rules. [Test and gate evidence](HARNESS.md) |
| 8. The brief and the rules file | 5 | 4 | `AGENTS.md` at `23620da` records the stack, contract, seed, clock, test-first process and security constraints. `brief.md` contains actual later PA4 prompts. The original foundation, contract and review excerpts were recovered in `7010b19`. This is a partial, dated transcription. [Brief](brief.md) · [Rules](AGENTS.md) |
| 9. AI-LOG.md | 10 | 9 | Dated PA4 entries include the tools, requests, decisions and observed checks. Examples include the malformed SQL in the initial seed and the encoded-ID 500 reproduced in `0b366ae` and corrected in `1f88739`. The team's seed isolation and authentication review requests can be matched to `8ac3bfb` and `3688019` through the recovered brief. The original three backend test files also passed 26/26 on current code in the replay recorded at `01cac88`. The log provides incomplete evidence of team-authored correction requests and test-diff reviews for every task. [PA4 AI log](AI-LOG.md#pa4) |
| 10. Commit history | 5 | 4 | The PA4 contract precedes backend implementation. Red and green commits are identifiable for campaign, applications, screening, scheduling and interviews. R6 and R7 share a test commit and an implementation commit, and the security gaps above limit the test-first claim. [Evidence and hashes](HARNESS.md) |
| **Total** | **100** | **91** | |

## What we did not manage

A single default-seed HTTP replay cannot show a failed publication leaving a draft. The dedicated S1, S3 and three-phase S4 regressions passed on existing behavior. Their original commits cannot establish red-first history. The local grader-style browser sequence passed. A combined clean-copy run of the full contract and grading guide in the course environment is pending. The proposed score uses the recorded local runs and the existing checkpoint.

If the team adopts this total, the PA4 ZIP name will be `24127099-24127510_91.zip`. This draft belongs at the PA4 archive root as `SELF_ASSESSMENT_REPORT.md`.
