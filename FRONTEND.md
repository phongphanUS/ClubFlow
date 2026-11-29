# ClubFlow PA3 frontend guide

The PA3 React foundation, public campaign and role sign-in are available. The mock serves all 29 documented endpoints.

## Team

| Full name | Student ID |
| --- | --- |
| Phan Tuấn Phong | 24127099 |
| Nguyễn Kim Thiên Phước | 24127510 |

## How to run

Run `node mock/server.mjs` from the repository root. It starts on loopback port 3001 in normal mode with the standard fixture. Set `PORT` before launch if the default port is occupied. Set `MOCK_MODE` to `normal`, `slow`, `error` or `empty` before launch. Restarting resets the records and preserves the demo tokens. Run `node --test mock/mock.test.mjs` for the local HTTP checks.

Use Node 22.12 or newer. Start the mock, then enter `client/` in a separate terminal and run `npm ci` followed by `npm run dev`. For the built frontend, run `npm run build` and then `npm run preview`. Open the loopback address printed by Vite. Both servers proxy `/api` to `http://127.0.0.1:3001` by default.

If port 3001 is occupied, set `PORT` in the mock terminal and set `CLUBFLOW_API_TARGET` to the matching loopback URL in the client terminal before starting Dev or Preview. In PowerShell, for example, set `$env:PORT = '3301'` in the mock terminal and `$env:CLUBFLOW_API_TARGET = 'http://127.0.0.1:3301'` in the client terminal.

For the live creation walkthrough, restart the mock with `MOCK_SCENARIO=live-demo`. It starts without a campaign or applications. Return to the standard fixture for the lecturer checker and seeded direct-route checks.

The [API contract](docs/api/README.md) explains how to run the lecturer's checker. The [mock verification](checks/pa3-mock.md) records the local runs and download checks.

## Demo accounts

The values below are fictional PA3 demo credentials. The name in examples is the token alias used by the contract checker.

| Name in examples | Role | Email | Password |
| --- | --- | --- | --- |
| `exec` | executive | `exec@clubflow.test` | `exec-demo` |
| `studentA` | applicant | `studenta@clubflow.test` | `studenta-demo` |
| `studentB` | applicant | `studentb@clubflow.test` | `studentb-demo` |
| `int-content` | interviewer | `content@clubflow.test` | `content-demo` |
| `int-comms` | interviewer | `comms@clubflow.test` | `comms-demo` |

## Routes

| Route | Access | Step | API |
| --- | --- | --- | --- |
| `/` | Public | C1 | `GET /api/campaigns/current` |
| `/sign-in` | Signed out | C2 | `POST /api/auth/login`. Accepts an optional `next` path for a protected route. |
| `/executive` | Executive | C2 | `GET /api/auth/me` when checking a restored session. |
| `/applicant` | Applicant | C2 | `GET /api/auth/me` when checking a restored session. |
| `/interviewer` | Interviewer | C2 | `GET /api/auth/me` when checking a restored session. |
| `/applicant/apply/:campaignId/:positionId` | Applicant | C1–C2 handoff | `GET /api/campaigns/current` for the selected position. The C5 form is pending. |
| Unmatched route | Public | C2 navigation | Shows a not-found page. No route-specific API call. |

The [C1–C2 browser evidence](checks/pa3-c1-c2/README.md) records the tested routes, viewports, sign-in behavior and mock modes.

## Product owner decisions

The contract uses the PA3 rubric and the final brief. No separately posted product-owner decision is used in this stage.

## Libraries

The client uses React and React DOM, React Router with BrowserRouter, and Vite. Styles are plain CSS. The browser bundle needs no external resources. The mock uses only Node's built-in modules.

## Not done

C3–C11 and the final integrated browser and HTML-validation checks are pending. The current build covers C1–C2 only.
