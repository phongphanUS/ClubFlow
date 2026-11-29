# ClubFlow PA3 frontend guide

The PA3 React app uses the documented recruitment API. The mock serves all 29 endpoints.

## Team

| Full name | Student ID |
| --- | --- |
| Phan Tuấn Phong | 24127099 |
| Nguyễn Kim Thiên Phước | 24127510 |

## How to run

Run `node mock/server.mjs` from the repository root. It starts on loopback port 3001 in normal mode with the standard fixture. Set `PORT` before launch if the default port is occupied. Set `MOCK_MODE` to `normal`, `slow`, `error` or `empty` before launch. Restarting resets the records and preserves the demo tokens. Run `node --test mock/mock.test.mjs` for the local HTTP checks.

Use Node 22.12 or newer. Start the mock, then enter `client/` in a separate terminal and run `npm ci` followed by `npm run dev`. For the built frontend, run `npm run build` and then `npm run preview`. Open the loopback address printed by Vite. Both servers proxy `/api` to `http://127.0.0.1:3001` by default.

If port 3001 is occupied, set `PORT` in the mock terminal and set `CLUBFLOW_API_TARGET` to the matching loopback URL in the client terminal before starting Dev or Preview. In PowerShell, for example, set `$env:PORT = '3301'` in the mock terminal and `$env:CLUBFLOW_API_TARGET = 'http://127.0.0.1:3301'` in the client terminal.

- **Default fixture** (`node mock/server.mjs`). Starts with the published campaign and Student A's A01 and A02. Use it for the lecturer checker, direct-route checks and duplicate application checks.
- **Live walkthrough** (`MOCK_SCENARIO=live-demo`). Starts without a campaign or applications. Run this fixture to demonstrate creating and publishing the campaign and making Student A's first two submissions. In PowerShell from the repository root, run `$env:MOCK_SCENARIO = 'live-demo'` then `node mock/server.mjs`. Use a separate normal fixture for the checker.

The [API contract](docs/api/README.md) explains how to run the lecturer's checker. The [mock verification](checks/pa3-mock.md) records the local runs and download checks.
The [repository checks](checks/pa3-ci.md) document the format, lint, mock integration and production build commands used by GitHub Actions.

## Demo accounts

The values below are fictional PA3 demo credentials. The name in examples is the token alias used by the contract checker.

| Name in examples | Role | Email | Password |
| --- | --- | --- | --- |
| `exec` | executive | `exec@clubflow.test` | `exec-demo` |
| `studentA` | applicant | `studenta@clubflow.test` | `studenta-demo` |
| `studentB` | applicant | `studentb@clubflow.test` | `studentb-demo` |
| `int-content` | interviewer | `content@clubflow.test` | `content-demo` |
| `int-comms` | interviewer | `comms@clubflow.test` | `comms-demo` |

### Numbered demo logins

Enter the number in the **Email address or demo ID** field. Each number is a second way to sign in to the same fictional account.

| Demo ID | Password | Account |
| --- | --- | --- |
| `1` | `1` | Executive |
| `2` | `2` | Student A |
| `3` | `3` | Interviewer Content |
| `4` | `4` | Interviewer Communications |

## Routes

The browser paths use IDs from the default fixture. A protected link opened while signed out returns to its original path, query and fragment after sign-in when the account has the required role. Reload restores the session in the same tab. Opening another role's route takes the user to their own workspace.

| Route | Access | Step | API |
| --- | --- | --- | --- |
| `/` | Public | C1 | `GET /api/campaigns/current` |
| `/sign-in` | Signed out | C2 | `POST /api/auth/login`. Accepts an optional `next` path for a protected route. |
| `/executive` | Executive | C2–C3 | `GET /api/auth/me` to check a restored session and `GET /api/campaigns` for the campaign workspace. |
| `/applicant` | Applicant | C2 | `GET /api/auth/me` when checking a restored session. |
| `/interviewer` | Interviewer | C2 | `GET /api/auth/me` when checking a restored session. |
| `/executive/campaigns/new` | Executive | C3 | `POST /api/campaigns`. Start the live-demo fixture to create a new campaign. |
| `/executive/campaigns/CF-2026` | Executive | C3 | `GET/PATCH /api/campaigns/:campaignId`, `POST .../publish`, `POST .../close`. |
| `/executive/campaigns/CF-2026/interview-setup` | Executive | C4 | `GET/PUT /api/campaigns/:campaignId/interview-setup`. Save new slots before assigning interviewer availability to them. |
| `/applicant/apply/CF-2026/P-CONTENT` or `/applicant/apply/CF-2026/P-COMMS` | Applicant | C5 | `GET /api/campaigns/current`, `GET .../application-slots`, multipart `POST .../applications`. Use the live fixture for the first submission. |
| `/applicant/applications` | Applicant | C6 | `GET /api/campaigns/current` and `GET /api/campaigns/:campaignId/applications` for own records. |
| `/applicant/applications/A01` or `/applicant/applications/A02` | Applicant | C6 | `GET /api/applications/:applicationId` for an owned record. Use Student A. |
| `/executive/campaigns/CF-2026/applications` | Executive | C7 | `GET /api/campaigns/:campaignId`, `GET .../applications` and `GET .../applications.csv`. The URL preserves search, filters, sort and page. |
| `/executive/campaigns/CF-2026/applications/A01` | Executive | C7 | Review list calls plus `GET /api/applications/:applicationId`, `GET .../cv`, `PATCH .../screening`. |
| `/executive/campaigns/CF-2026/schedule` | Executive | C8 | `GET .../schedule`, `GET .../interview-setup`, `GET /api/applications/:applicationId`, `POST .../schedule/generate`, `PATCH .../schedule/assignments/:applicationId`, `PUT .../schedule/draft`, `GET .../schedule.csv`. |
| `/executive/campaigns/CF-2026/schedule/confirm` | Executive | C9 | `GET .../schedule` and `POST .../schedule/confirm`. A fresh fixture has no generated draft. |
| `/interviewer/interviews` | Interviewer | C10 | `GET /api/me/interviews` for assigned and confirmed interviews only. |
| `/interviewer/interviews/V-A01` | Interviewer | C10 | `GET /api/me/interviews`, authorized PDF from returned `cvPath`, `POST /api/interviews/:interviewId/assessment`. A direct detail route requires a confirmed assignment to the signed-in account. |
| `/executive/campaigns/CF-2026/results` | Executive | C11 | `GET /api/campaigns/:campaignId/applications?status=shortlisted` for the results list. |
| `/executive/campaigns/CF-2026/results/A01` | Executive | C11 | `GET /api/applications/:applicationId`, `PUT .../result`, `POST .../result/publish`. Recording requires a confirmed interview with an assessment. |
| `/applicant/notifications` | Applicant | C11 | `GET /api/me/notifications`. Each notification links to the owned application. |
| `/not-found` | Public | C2 navigation | Example unmatched route. No route-specific API call. |

The [C1–C2 browser evidence](checks/pa3-c1-c2/README.md) records the tested routes, viewports, sign-in behavior and mock modes.
The [C3–C6 browser evidence](checks/pa3-group5.json) records the live-demo campaign, applicant submission and mode checks.
The [C7–C9 browser evidence](checks/pa3-group6.json) records the review, scheduling, confirmation and mode checks.
The [C10–C11 browser evidence](checks/pa3-group7.json) records assigned interviews, assessment and duplicate refusal, private drafts and result release.
The [integrated acceptance and replay instructions](checks/pa3-acceptance.md) cover all C1–C11, the three viewport widths, four modes, network requests and rendered HTML validation.

The sign-in behavior follows the course's [reading on sign-in and protected routes](https://classroom.google.com/c/ODg3NzU5NzcwNzk5/m/OTAwODczNjQxNTQx/details). See the [UI follow-up checks](checks/pa3-ui-followup.json) for the three sign-in cases and form checks.

## Product owner decisions

The contract uses the PA3 rubric and the final brief. No separately posted product-owner decision is used in this stage.

## Libraries

- React and React DOM render the UI and manage native HTML form state.
- React Router with BrowserRouter provides direct paths, navigation and role guards.
- Vite builds the offline browser assets and proxies the API in development and preview.
- Plain CSS provides responsive layout and focus styles. The mock uses Node's built-in modules.

## Not done

The scheduling form uses the campaign's slot duration. Change the duration in Interview Setup. The assistant ran the recorded browser and contract checks. The independent student run is pending.
