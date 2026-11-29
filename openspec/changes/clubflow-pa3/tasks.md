# Tasks

All boxes track actual work. Work one numbered PA3 group at a time and return its evidence for review. Use the commit sequence below and record actual prompts, changes, rejections and checks in the PA3 brief and AI log as applicable.

## Commit sequence

1. Commit the approved **full API contract** in `docs/api/` before any mock implementation commit.
2. Commit the **verified mock** separately before any frontend code that calls the API.
3. Commit each **frontend step or coherent group** with a descriptive message after its checks. Commit approved contract changes before code that uses them and record the reason in `## Changes`.
4. Before each new assistant request, preserve completed work in an actual commit so that the next change has its own diff. Use the real contributor identity. Check the diff in `docs/api/` and `mock/` after frontend requests. Do not create empty commits to simulate a checkpoint.
5. For the final audit, inspect `git log -- docs/api mock client` and the extracted ZIP's `.git` to verify the order and real history.

## 1. Team review of the API inventory

- [x] 1.1 Review the [C1–C11 endpoint inventory](../../../docs/api/README.md) against the rubric and obtain approval of the list. The user approved the 29-endpoint list on 2026-11-29. The local inventory check covered every step and found no duplicate method/path pairs.
- [x] 1.2 Resolve the remaining contract details, including close and publish behavior, draft semantics, assessment fields, result release and repeatable fixtures. Record the decisions and applicable product-owner sources before finalizing the full contract.

## 2. Full API contract

- [x] 2.1 Complete `docs/api/README.md` and per-resource contracts with Bearer auth, roles, parameters and limits, responses, shared error shape, applicable statuses and Changes sections. Cross-check the table against all C1–C11 calls.
- [x] 2.2 Write executable request/response examples for every endpoint with the lecturer's documented format and fresh-mock execution order. Verify auth aliases, expected file response metadata and prerequisites statically, and record which checks await a running mock.
- [x] 2.3 Add the real PA3 brief and the `FRONTEND.md` demo account/setup sections needed for checker execution. Commit the reviewed contract before mock code and verify the commit and scoped diff.

## 3. Mock and contract verification

- [x] 3.1 Build the dependency-free mock entry point and reproducible fixtures. Verify the seed, required role accounts, separate A01/A02 records, direct-route fixtures, restart behavior, and one method/path/status line per request.
- [x] 3.2 Implement the contract's authorization and recruitment transitions. Exercise invalid publish, duplicate and closed applications, per-record screening, schedule conflicts and lock, assigned CV access, assessment and published notification.
- [x] 3.3 Exercise all four modes, including nested empty lists, restart-stable tokens, sign-in during error mode, and expected delays. Save actual command output or observations.
- [x] 3.4 Run the lecturer checker against a fresh mock, verify file downloads separately where needed, and compare request logs against the inventory. Record actual results, including the team's own run, and commit the verified mock before frontend callers.

## 4. React foundation and C1–C2

- [x] 4.1 Set up React/Vite, React Router, accessible shared styles and both relative API proxy modes. Verify local build and preview. Add the working run commands to `FRONTEND.md`.
- [x] 4.2 Implement the public campaign and sign-in for C1–C2. Verify draft and published public states, all demo roles, shared token state, sign-out, direct and return routes, reload, browser Back and 404. Add tested routes and endpoint references to `FRONTEND.md`.
- [x] 4.3 Check the data and form patterns against slow, error and empty mode before extending them. Verify error-mode retry with retained demo session and capture relevant request-log evidence. Commit this group and log what was checked.

## 5. Campaign, interview setup and applicant journey (C3–C6)

- [x] 5.1 Deliver C3 campaign draft, preview and successful or refused publication with dynamic department and position rows. Check field errors and that invalid dates and quotas preserve entered values.
- [x] 5.2 Deliver C4 interview setup and verify multi-position eligibility, slots, room selections and all allowed durations after save and reload.
- [x] 5.3 Deliver C5–C6 submission and own-application views. Check valid PDF, non-PDF and size rejection, motivation length, available slots, separate positions, duplicates, closed application state and ownership on a direct route.
- [x] 5.4 Verify this group's direct routes, forms and applicable mock modes, document routes and calls, and record a descriptive commit and actual checks.

## 6. Executive review, scheduling and confirmation (C7–C9)

- [x] 6.1 Deliver C7 statistics, search, filters, sort, pagination, CSV, CV and note details, and per-application decisions. Verify A01/A02 independence, filter persistence and matching exported data.
- [x] 6.2 Deliver C8 generation, changes, resolution, manual assignment, draft save and export. Verify eligibility, durations, unassigned reasons, each overlap type, adjacent slots and counts.
- [x] 6.3 Deliver C9 summary, API refusal reasons, valid confirmation and read-only behavior. Check every prerequisite and visibility of confirmed details for the permitted roles.
- [x] 6.4 Verify this group's direct routes, forms and applicable mock modes, document routes and calls, and record a descriptive commit and actual checks.

## 7. Assessments and results (C10–C11)

- [x] 7.1 Deliver C10 list, assigned CV access and a single assessment. Verify a confirmed assigned interview, duplicate refusal and access refusal for another Interviewer.
- [x] 7.2 Deliver C11 draft result, publication and applicant notification. Verify unpublished data stays private, publication changes one application, repeated publication yields no duplicate, and Student A sees the result on the correct record.
- [x] 7.3 Verify this group's direct routes, forms and applicable mock modes, document routes and calls, and record a descriptive commit and actual checks.

## 8. Integrated acceptance on the submitted build

- [ ] 8.1 Walk C1–C11 from built preview on localhost with external networking disabled. Compare actual requests and responses with the contract, re-run the fresh-mock checker and verify every Fix these requirement.
- [ ] 8.2 Open every documented route directly at 360, 768 and 1280 px with the required roles. Record actual widths, scrollWidth, protruding/clipped elements, keyboard focus, 44 px targets and review list/detail behavior. Obtain actual W3C results using rendered main-screen HTML.
- [ ] 8.3 Rerun every data screen in all applicable modes and inspect request logs, including retry without reload and search behavior. Verify route, permissions and mode evidence can be reproduced from the documented instructions.

## 9. Submission readiness

- [ ] 9.1 Cross-check the English brief, project rules, `FRONTEND.md`, AI log and Git history against all nine criteria. For real assistant mistakes, verify the check, correction request and fix commit. Record incomplete evidence accurately.
- [ ] 9.2 Have the team review its nine evidence-backed self-assessment rows, verified roster and total. Verify the claimed total matches the final ZIP name.
- [ ] 9.3 Build after the final code change and assemble the PA3 ZIP using the list below. Extract it to a fresh folder and verify all paths, Git history, build files, documented startup and the evidence cited in self-assessment.

### PA3 ZIP contents

- One enclosing repository folder, with hidden `.git/` and its history.
- `client/` source and its latest `client/dist/` build.
- `mock/server.mjs` and `mock/data/`.
- `docs/api/` with the complete contract and runnable examples.
- The assistant rules file `AGENTS.md` and the English documents `FRONTEND.md`, `brief.md`, `AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md`.
- Local evidence cited in the submission documents. Exclude all `node_modules/` directories and any real credentials or personal files.
- One ZIP per team named with its student IDs in ascending order and the approved self-assessment total, for example `<id1>-<id2>_<score>.zip` for two members.

## 10. GitHub Actions evidence for PA5

Start this separate track during PA3 once the relevant mock and client commands are available in groups 3–4. The checks remain runnable locally for PA3 grading and packaging.

- [x] 10.1 Define and document the team's local format check, lint and test commands. Run each from a fresh project copy and record the command and outcome so CI can reuse it.
- [x] 10.2 With the team's authorized GitHub access, connect the existing repository to a private remote and commit a workflow under `.github/workflows/` that runs the same checks on every push. Verify an actual PA3 Actions run and record its link and commit in the project log.

### PA5 evidence follow-up

- Keep the workflow running across PA3 and PA4 so the PA5 evidence covers more than one milestone. Record an actual failed run if one occurs and retain the fix commit and subsequent successful run. Use observed results and avoid manufactured failures.
- For PA5, capture the Actions history in `checks/ci-runs.png`, run the documented gates on a clean copy of the `final` commit and record the outputs in `checks/gates-final.txt`. In `HARNESS.md`, link the workflow, runs and fixes to the actual history.
