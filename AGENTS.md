# ClubFlow project rules

## Scope and workflow

- PA4 is the active implementation milestone. Follow the PA4 rubric and ClubFlow brief, preserve the PA3 C1–C11 flow, and collect PA5 evidence as work happens. Preserve the PA2 prototype, PA3 mock, checks, logs and Git history.
- Keep the 29 routes, response shapes and relative `/api` calls in `docs/api/`. Record approved changes under `## Changes` and commit them before the implementing code. Raise contract, fixture or test discrepancies before changing them to make implementation pass.
- For each rule R1–R8 and security check S1–S5, write a named HTTP test, run it red for the intended reason and commit it before the fix. Include a positive request when a missing endpoint could pass the refusal check. Review `git diff -- server/test` after every assistant implementation task.
- Work in the latest user-approved stage. Use separate, descriptive commits for rules, tests, implementation and each harness change. Record actual prompts in `brief.md` and append to `AI-LOG.md` with the tool, work accepted or rejected, and checks actually run. Use English for project documents and preserve original user quotations.

## Stack and seed

- Use Express in `server/`, Node 22 for marking, PostgreSQL 17 via `DATABASE_URL`, and the existing React/Vite client. Keep the install reproducible with `npm ci --ignore-scripts`. Document `PORT`, `DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR` and `APP_TODAY` in `server/.env.example` when the scaffold exists.
- Reseeding restores published `CF-2026`, Student A's A01 Content and A02 Communications, Student B's rejected A03 Communications, and next ID A04. Keep A01's seed note private. Use `APP_TODAY=2026-11-02T09:00:00+07:00` for recruitment and real time for JWT expiry.
- For automated R1 tests, start with an empty database, apply the schema, provision the fictional Executive, and create the draft through the API. The published default seed demonstrates invalid-form refusals and unchanged published state. Document the draft-specific gap in `BACKEND.md` without assuming the grader will use another seed.
- Preserve the client role routes, direct links, loading, retry and empty states, form values and server field errors. On a protected 401, clear the session and show a message at sign-in. Keep labelled forms, visible focus, readable review details, local table scrolling, and the 360, 768 and 1280 px layouts.

## Server invariants

- Validate inputs and return the shared error shape. Use parameterized SQL and allowlisted sort fields. Verify JWTs and enforce role, ownership and confirmed assignment on the server. Keep screening notes Executive-only.
- Enforce one application per applicant and position, motivation up to 300 words, and selectable availability. Check CV bytes and size, use a generated storage name, and clean up refused uploads. Keep screening decisions and results per application.
- Schedule shortlisted applications only. Recheck qualification, availability, time and overlaps for applicant, interviewer and room after edits. Confirm only after closure, review of all applications and valid conflict-free assignments. Freeze campaign, screening and schedule edits after confirmation. Apply the separate rules for assessments and published results.
- Never commit `.env`, secrets, real CVs or private student data. Never allow unrestricted CORS, interpolate request data into queries, trust a request-supplied role or storage filename, or weaken a test or gate to make it pass.

## Checks and delivery

- Match CI locally. For the client, use Node 24 with `npm --prefix client run format:check`, `npm --prefix client run lint`, `npm --prefix client test` and `npm --prefix client run build`. For the backend, use Node 22 and PostgreSQL 17 with `npm --prefix server run format:check`, `npm --prefix server run lint` and `npm --prefix server test`. See `HARNESS.md` for setup, run evidence and real failures.
- Verify a clean install and offline `npm test` against an empty database. Reseed and restart before each contract file and `BACKEND.md` check. Rebuild `client/dist/`, walk C1–C11 on Express, and confirm data survives a server restart. Record only checks actually performed.
- Keep evidence and self-assessments tied to files, commits or runs. The submission ZIP includes `.git` and `client/dist/` and excludes installed dependencies, `.env` and uploaded files. Pushing, publishing and Classroom submission require user authorization.
