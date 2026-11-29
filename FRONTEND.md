# ClubFlow PA3 frontend guide

The local PA3 mock serves all 29 documented endpoints. The React build is pending.

## Team

| Full name | Student ID |
| --- | --- |
| Phan Tuấn Phong | 24127099 |
| Nguyễn Kim Thiên Phước | 24127510 |

## How to run

Run `node mock/server.mjs` from the repository root. It starts on loopback port 3001 in normal mode with the standard fixture. Set `PORT` before launch if the default port is occupied. Set `MOCK_MODE` to `normal`, `slow`, `error` or `empty` before launch. Restarting resets the records and preserves the demo tokens. Run `node --test mock/mock.test.mjs` for the local HTTP checks.

When the client is available, enter `client/` in a separate terminal and run `npm ci` then `npm run dev`. For the submission build, use `npm run build` then `npx vite preview` in `client/`.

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

Add the verified browser paths, roles, C1–C11 steps and endpoint dependencies as the screens are delivered.

## Product owner decisions

The contract uses the PA3 rubric and the final brief. No separately posted product-owner decision is used in this stage.

## Libraries

The mock uses only Node's built-in modules. React, Vite and React Router are planned for the client. Record their actual use when the client is implemented.

## Not done

The C1–C11 browser routes, browser acceptance and compiled frontend are pending.
