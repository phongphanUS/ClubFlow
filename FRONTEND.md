# ClubFlow PA3 frontend guide

The API contract is ready for the mock stage. The commands below describe the planned local setup. The mock and React build are pending.

## Team

| Full name | Student ID |
| --- | --- |
| Phan Tuấn Phong | 24127099 |
| Nguyễn Kim Thiên Phước | 24127510 |

## How to run

Once the mock is implemented, run `node mock/server.mjs` from the repository root with the standard fixture in normal mode. The default port is 3001. In a separate terminal, once the client exists, enter `client/` and run `npm ci` then `npm run dev`. To check the submission build, run `npm run build` then `npx vite preview` in `client/`.

For the live creation walkthrough, restart the mock with `MOCK_SCENARIO=live-demo`. It starts without a campaign or applications. Return to the standard fixture for the lecturer checker and seeded direct-route checks.

The [API contract](docs/api/README.md) explains how to run the lecturer's checker, including fixture selection and separate verification of file downloads.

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

The mock is planned with Node built-ins only. React, Vite and React Router are planned for the client. Record actual dependencies and their purposes when the client is implemented.

## Not done

The mock, C1–C11 browser routes, mode tests, runtime contract verification and the compiled frontend are pending.
