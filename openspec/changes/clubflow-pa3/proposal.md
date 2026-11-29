# Proposal

## Why

ClubFlow's PA2 prototype demonstrates three Executive screens with static sample states. PA3 needs a working recruitment application for all three signed-in roles and public visitors, with a documented interface that PA4 can serve without rewriting the frontend.

## What Changes

- Plan the complete C1–C11 flow for one club and campaign, from the public campaign page through publishing results and notifying the applicant.
- Use the approved endpoint inventory in [docs/api/README.md](../../../docs/api/README.md). Document access, inputs, results, errors, and runnable examples, then commit the full reviewed contract before writing the mock.
- Implement a Node mock with repeatable fixtures and four grading modes, followed by a React/Vite app that uses the mock only through the agreed API.
- Target the highest scoring band across all nine PA3 criteria with reproducible checks and authentic evidence. Verify the browser flow, contract, forms, accessibility, local build and Git history.
- Keep the product scope at PA3. Plan an early GitHub Actions run during PA3 so PA5 can show real CI history across milestones. PA4 Express, database persistence, production authentication, public deployment, and Classroom submission are outside this change.

## Capabilities

### New Capabilities

- `recruitment-api`: A reviewed, testable API boundary and mock behavior that the frontend can use and PA4 can implement.
- `recruitment-workflow`: Role-specific recruitment from a public campaign to released results, with independent applications and enforceable scheduling rules.
- `recruitment-web-delivery`: A navigable, accessible and responsive React application with reproducible browser and submission checks.

### Modified Capabilities

None. No baseline capabilities are registered. The separate PA2 prototype change remains in its existing state.

## Impact

- `docs/api/`, `mock/`, and `client/` will contain the PA3 contract, mock, and app, respectively.
- `FRONTEND.md`, `brief.md`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md`, and local evidence document the milestone.
- The existing PA2 root prototype and history remain available. Endpoint inventory review is complete. The next checkpoint is resolving the remaining contract details.
