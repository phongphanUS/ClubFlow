# PA4 brief supplied to the assistant

These excerpts from the team's original requests are in conversation order. They were transcribed on 2026-12-04 during the assessment review. The PA3 brief is preserved at `git show ffcdced:brief.md`. The later requests below retain their original wording.

## Repository handoff and contract

> I'm taking over PA4 and PA5 after my teammate completed PA3. Please read the three rubrics and inspect our existing ClubFlow repository and Git history.

> I agree with your proposed PA4 seed: A03 belongs to Student B (Communications, rejected), the next application is A04, and APP_TODAY stays fixed as proposed. Keep the 29 endpoints and existing response shapes.

> One concern: R1 needs a real draft, but the default seed already contains a published campaign. Use an empty database and API-created draft for the automated R1 tests. For BACKEND.md, don't assume a special seed is accepted by the grader. Identify what can actually be demonstrated from the default seed, and flag any unresolved rubric conflict.

> Please update the API contract and its Changes sections first, checking all affected examples, IDs, counts, CV filename behavior, and JWT requirements. Commit the contract separately before backend code.

## Foundation and verification

> Use Node 22 and PostgreSQL 17. Set up the modular Express project in `server/`, database connection through DATABASE_URL, schema, repeatable seed, and `.env.example`. Make sure dependencies work with `npm ci --ignore-scripts`.

> Keep commits small and separate, especially harness changes. For behavior that needs implementation, write and commit a failing test first, then make it pass. Update AI-LOG.md and HARNESS.md with actual evidence.

> Please also review the destructive reseed behavior, future foreign-key constraints, and the missing JWT_SECRET in the backend CI job. Use a clearly test-only secret when authentication tests need one.

## Authentication and team review

> Use the existing password-hash format and PostgreSQL data.
>
> Use parameterized database queries.

> Do not modify contract examples, seed data, or existing tests just to make implementation pass.

> If a genuine conflict exists, report it before changing the contract.

> Remove the backend's runtime dependency on mock/http.mjs. Extract or relocate the required validation/error helpers without changing the API contract or weakening existing tests.

> Add a real HTTP integration test that chains authenticate() and allowRoles() using valid signed JWTs. Also test that changing or deleting an account after token issuance causes authentication to fail appropriately.

## Campaign, applications and screening

> Implement the existing campaign endpoints according to docs/api/README.md, without changing the approved contract or PA3 behavior.

> Run backend and PA3 regression gates, update AI-LOG.md and HARNESS.md with real evidence, and commit changes separately.

> Scope this stage to the existing application endpoints needed for:
>
> - Application submission and retrieval/listing
> - R2: submission field validation
> - R3: duplicate applications for the same position
> - S4: application ownership and protected CV access
> - S5: secure PDF upload and storage

> Use genuine HTTP integration tests and commit failing tests before implementation. Include boundary, negative, cross-user, persistence, and file-system assertions. Run the strict contract checker for all application examples applicable to this stage.

> Also verify that R3 duplicate prevention is race-safe at the database level; add a regression test if that guarantee is currently missing.

## Checkpoint release decision

> Approved. Push the audited commit e12e808 to origin/master using a normal fast-forward push, provided the remote HEAD is unchanged.

## PA4 R5 scheduling request

> Checkpoint CI passed. Record the verified run in HARNESS.md and AI-LOG.md.
>
> Next, implement R5 scheduling generation according to the PA4 rubric and existing API contract. Cover interviewer qualifications, applicant/interviewer/room availability, allowed durations, and explicit unassigned reasons.
>
> Follow AGENTS.md and test-first history. Run relevant gates and report commits, test results, and blockers.
>
> Keep R6 conflict recalculation and R7 confirmation for the next stage. Don't push yet.

## PA4 interview setup request

> R5 looks good. Implement the remaining interview setup endpoints from docs/api/README.md so Executive can configure interviewers, rooms, availability, and slot duration through HTTP.
>
> Verify an end-to-end flow from setup to schedule generation without directly inserting setup data in tests.
>
> Follow AGENTS.md and test-first commits. Run relevant gates and strict contract checks. Report commits, results, and blockers. Leave R6–R7 for the next stage. Don't push.

## PA4 R6 and R7 request

> Implement R6 conflict recalculation and R7 schedule confirmation according to the existing API contract and PA4 rubric.
>
> Cover applicant/interviewer/room conflicts, draft revisions, unassigned reasons, and confirmation blockers. Confirmation must require a closed campaign, reviewed applications, and a valid schedule. After confirmation, prevent changes that would invalidate the locked result, including interview setup changes.
>
> Follow AGENTS.md and test-first commits. Run regression and strict contract checks. Report commits, test results, and remaining blockers. Don't push.

## PA4 R8 request

> Implement the remaining interviewer listings, R8 assessments, Executive outcomes, and notifications according to the existing PA4 API contract.
>
> Enforce assigned-interviewer access, one assessment per assigned interview, independent outcomes per application, and correct applicant notifications. Verify authorization, persistence, and confirmed-schedule requirements.
>
> Follow AGENTS.md and test-first commits. Run backend/PA3 regression gates and strict contract checks. Report commits, test results, and blockers. Don't push.

## PA4 React integration request

> Move to PA4 React integration. Connect the existing PA3 frontend to the real Express/PostgreSQL backend without changing the approved API contract.
>
> Verify login, application submission/CV, screening, scheduling, assessments, and results through the real UI. Handle expired sessions with a clear sign-in message and ensure production does not depend on the mock server.
>
> Follow AGENTS.md, run relevant gates, and report blockers, test results, and commits. Don't push yet.

## PA4 and PA5 grading documentation request

> Complete the PA4/PA5 P0 documentation first.
>
> Finish BACKEND.md with all rubric-required grading instructions and R1–R8/S1–S5 evidence.
>
> Draft separate English self-assessments: 10 PA4 criteria and 6 PA5 criteria, with justified scores and honest limitations. Preserve the existing PA3 report and avoid overwriting one assessment with the other.
>
> Follow the rubrics and actual Git evidence. Commit documentation changes separately. Report remaining gaps and proposed scores. Don't push, tag, or package yet.

## PA5 dossier evidence request

> Complete the PA5 dossier gaps first: gate evidence, verified AI self-review incidents, human approvals, and remaining HARNESS.md/AI-LOG.md details.
>
> Use only real Git, test, and CI evidence. Verify which automated gate caught the encoded-ID incident, and don't invent missing failures or approvals.
>
> Commit documentation changes separately. Report remaining blockers and the revised defensible PA5 score. Don't push or tag yet.

## PA4 final browser rehearsal request

> Run the final PA4 grader-style browser rehearsal against production React + Express + PostgreSQL.
>
> Cover C1–C11, campaign setup, validation errors, visible scheduling conflicts, confirmation blockers, completed workflow, and persistence after restart.
>
> Use a disposable database. Record actual pass/fail results and fix only confirmed blockers. Follow AGENTS.md and report commits and remaining gaps. Don't push, tag, or package yet.

## PA4 security regression request

> Let's improve the defensible PA4 score before finalizing.
>
> Add dedicated HTTP regression tests for S1 (SQL injection and sort whitelisting) and S3 (CORS), plus any clearly missing S4 authorization cases. Fix only confirmed bugs.
>
> Keep the new tests honest as late coverage; don't rewrite Git history. Run all relevant gates and update BACKEND.md and the PA4 self-assessment with verified evidence.
>
> Report commits, test results, and remaining deductions. Don't push or package yet.

## PA4 and PA5 score review request

> Our team wants to self-assess both PA4 and PA5 above 90/100.
>
> Review the remaining rubric deductions and strengthen the supporting evidence wherever possible. Propose criterion-level scores above 90, clearly identifying any weaker claims or remaining risks.
>
> Preserve genuine Git and CI history. Do not fabricate evidence or alter tests merely to justify higher scores. Don't push or package yet.

## PA6 W4.3 supplementary evidence request — 29 December 2026

Original user authorization, preserved in Vietnamese:

> Ok, vậy bạn bổ sung bằng chứng W4.3 đúng như hai đứa đã làm, ghi rõ là xác nhận bổ sung hôm nay. Commit tài liệu riêng rồi push bình thường và kiểm tra CI nhé, giữ nguyên tag final.

Scope: record the human-performed PA6 rehearsal with accurate attribution and today's confirmation date; use a separate documentation commit and a normal push; verify CI on that exact commit. Preserve all application code, tests, earlier history and the existing `final` tag. Completion requires reviewing the documentation-only diff and checking the pushed commit, CI jobs and unchanged tag. Do not invent historical decisions, failures or approvals.
