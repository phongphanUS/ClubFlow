# Self-assessment — PA3

**Status: Confirmed by the user on 30 November 2026 (Asia/Saigon).**

Submitted by:

- 24127099 — Phan Tuấn Phong
- 24127510 — Nguyễn Kim Thiên Phước

Claimed total: **90 / 100**. The user chose this conservative team self-assessment after reviewing the proposed total. The final ZIP name is `24127099-24127510_90.zip`.

## Criterion-by-criterion assessment

| Criterion | Maximum | Claimed | Evidence |
| --- | ---: | ---: | --- |
| 1. C1–C11 recruitment workflow | 25 | 23 | One live-demo campaign went from draft to publication, two applications, per-record review, corrected schedule, assessment and one applicant notification. [Walkthrough and eight fixes](checks/pa3-acceptance.md), [browser and request evidence](checks/pa3-integrated.json). |
| 2. Routing, sign-in and state | 10 | 9 | Three roles, direct links, reload, Back after sign-out, role refusal, missing routes and safe sign-in return paths. Search and filters survived closing details. [C1–C2 evidence](checks/pa3-c1-c2/README.md), [review evidence](checks/pa3-group6.json). |
| 3. Data from the API | 10 | 9 | The browser used all 29 documented operations. Checked normal, slow, error and empty across 16 data routes. Retry recovered all 16 without reloading the page or signing in again. [Run and request matrix](checks/pa3-modes.json). |
| 4. Forms and validation | 10 | 9 | Labelled form errors, field retention and pending submission checks. Verified invalid campaign dates and quota, all slot durations, CV type, size and signature, motivation word count, slot selection, assessment, and result decision. [C3–C6 checks](checks/pa3-group5.json), [C7–C9 checks](checks/pa3-group6.json), [C10–C11 checks](checks/pa3-group7.json). |
| 5. API contract and four-mode mock | 15 | 15 | Contract and examples cover all 29 endpoints. The original lecturer checker passed 63/63 examples on a fresh mock. Mock HTTP tests passed 7/7 and checked actual PDF/CSV bytes, authorization, restart and four modes. [Contract](docs/api/README.md), [final checker output](checks/pa3-contract-final.txt), [mock evidence](checks/pa3-mock.md). |
| 6. Responsive, semantic and valid UI | 5 | 5 | Checked direct states at 360, 768 and 1280 px, one h1 and main landmark, visible keyboard focus, labelled controls, 44 px small-screen targets and local table scrolling. Nu Html Checker validated 23 rendered HTML snapshots with no errors. [Browser evidence](checks/pa3-integrated.json), [validator output](checks/pa3-html-validation.txt). |
| 7. Brief and project rules | 10 | 8 | The English [brief](brief.md) preserves the real prompts and the [rules](AGENTS.md) state API boundaries, the approved stack, UI states, accessibility, and staged delivery. |
| 8. AI log | 10 | 7 | The [log](AI-LOG.md) records real prompts, tool use, decisions, observed failures, fixes and checks. The assistant found and corrected implementation issues. The PA3 record does not include two distinct student-authored correction prompts for those defects. |
| 9. Git history | 5 | 5 | `f807725` precedes mock `50e6bfe` and client `8398267`. The next groups have separate commits and the checks have a real CI run. [Git ordering and reproduction](checks/pa3-acceptance.md), [CI evidence](checks/pa3-ci.md). |
| **Total** | **100** | **90** | |

## Work remaining and reflection

The PA3 check records are assistant-run. The team can repeat the walkthrough using [FRONTEND.md](FRONTEND.md) and compare the outcomes with the [acceptance evidence](checks/pa3-acceptance.md). PA4 production persistence and authentication remain future milestones.

Running a clean build and keeping route, mode and network observations close to each commit made it possible to identify errors early. For the next milestone, record the team's own rehearsal and any correction requests alongside the assistant's evidence so both sources are clear.

The historical [PA2 self-assessment](PA2-SELF_ASSESSMENT_REPORT.md) records its separately approved score and verification status.
