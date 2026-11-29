# ClubFlow project rules

## Milestone and approvals

- PA3 is the active milestone. Follow the PA3 rubric and ClubFlow final project brief. Use the PA4 and PA5 rubrics to keep the API handoff and project evidence usable in later milestones.
- Continue in the existing Git repository. PA2's root HTML/CSS, prototype guide, checks, and OpenSpec change are historical PA2 work. Preserve their history and outstanding verification status. The PA2 OpenSpec change does not govern PA3.
- Work in reviewable stages. For PA3: propose and review the C1–C11 endpoint inventory; complete and commit the approved API contract; implement, verify, and commit the mock; build the React flow in reviewed groups; then verify, self-assess, and package.
- Work within the latest user-requested stage. Record endpoint review before completing the contract. Begin mock implementation after the verified contract commit and an instruction to proceed. Finish a requested stage, report actual checks, and wait before advancing to the next stage.
- Keep the rules, API docs, brief, guides, AI log, and self-assessment in English. Keep actual Vietnamese prompts verbatim when recording them and clearly label any English explanation.

## PA3 stack and API boundary

- Build one club's recruitment flow, C1–C11, for Visitor, Applicant, Executive, and Interviewer. Visitor is a public access level. The three sign-in roles use fictional demo accounts.
- Use React with Vite in `client/` and React Router. Start with plain CSS and labelled HTML forms managed in React. Discuss any additional dependency with the team before adding it. Bundle the runtime and assets locally for offline marking.
- Put the contract in `docs/api/`. Define every endpoint, access rule, input, response, and applicable error. Include runnable examples and a `## Changes` section in each resource document. Commit the contract, then the mock, before committing frontend code that calls them.
- Put the mock in `mock/server.mjs`, with fixtures in `mock/data/`. Use Node built-in modules only. Implement `normal`, `slow`, `error`, and `empty` modes. Keep state in memory, reset it on restart, and keep demo tokens usable after restart. Log method, path, and status for each request.
- Frontend requests use relative `/api/...` paths. Configure `server.proxy` and `preview.proxy` in Vite for the mock at port 3001. PA4 Express must be able to replace the mock on the same API boundary.
- Use only documented endpoints. If a frontend task needs an undocumented behavior, report the gap for team review. Do not change the contract, mock, fixtures, or tests to make a frontend implementation pass. Record approved API changes before the code that uses them.
- Read domain data from the API. Keep the signed-in user and token in a shared auth context, send Bearer authorization on protected requests, and handle role access, reloads, direct links, sign-in return paths, sign-out, and unknown routes.
- Show loading, retryable errors, and empty data. Avoid repeated requests while waiting. Associate field errors with labelled inputs, keep form values after errors, and prevent duplicate pending submissions.

## Product rules and accessibility

- Use one campaign timeline and fictional records. Student A's A01 and A02 are separate applications to Content and Communications. Keep applicant and interviewer identities distinct. Keep application, screening, schedule, assessment, and result states distinct.
- Keep screening notes Executive-only. Limit applicants to their own applications and interviewers to assigned, confirmed interviews and related CVs. Validate CV PDF, file size up to 5 MB, motivation up to 300 words, and selectable availability.
- Schedule only shortlisted applications. Check qualification, availability, room, slot duration, and genuine applicant/interviewer/room overlaps. Preserve unassigned rows with reasons. Confirm only after applications close, all are reviewed, and every shortlist has a conflict-free valid assignment. Freeze campaign, screening, and schedule edits on confirmation while allowing the separate assessment and result workflow.
- Compute counts from API data. Keep titles specific, status labels textual, and the review list and details readable together. Avoid unsupported verification claims and template footers.
- Use one h1 per screen, sequential headings, landmarks, visible labels and focus, and semantic links and buttons. At 360 px, standalone controls are at least 44 px tall. At 360, 768, and 1280 px, avoid page-level horizontal scroll or clipping. A labelled, keyboard-accessible table wrapper may scroll locally. Preserve readable Vietnamese text and at least 4.5:1 contrast for normal text.

## Checks, Git, and delivery

- Validate the contract and run the lecturer's `contract-check.mjs` against a freshly started mock when available. Run the Vite build and preview with JavaScript enabled. Test each demo role, every route directly at all three widths, C1–C11, all four mock modes, and rendered HTML validity.
- Keep tracked changes scoped and make descriptive commits with the real contributor identity. Preserve existing commits. Document actual prompts in the PA3 `brief.md` and append one task entry under `## PA#3` in `AI-LOG.md` with Tool, Asked for, Changed, Rejected, and actual checks. Keep all PA2 log entries. Distinguish assistant checks from checks performed by a student.
- Prepare formatter, linter, tests, and shared CI commands as separate reviewed work so PA5 can trace real runs, failures, fixes, and rules changes. Do not fabricate a CI failure or rewrite history. Do not commit secrets, real CVs, or private student data in fixtures.
- PA3 delivery includes `client/dist/`, `FRONTEND.md`, `brief.md`, `AI-LOG.md`, and a nine-criterion `SELF_ASSESSMENT_REPORT.md`. Prepare the local ZIP with the enclosing repo directory and hidden `.git`, excluding `node_modules/`. Use verified ascending team IDs and the team's approved score. External sharing, GitHub setup, and Classroom submission require an instruction covering that action.
