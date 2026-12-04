# Self-assessment — PA5

Draft for team review. The score reflects the evidence available during the dossier audit.

Submitted by:

- 24127099 — Phan Tuấn Phong
- 24127510 — Nguyễn Kim Thiên Phước

**Proposed total: 85 / 100**

| Criterion | Maximum | Claimed | Evidence and limits |
| --- | ---: | ---: | --- |
| 1. The rules file and how it changed | 15 | 14 | The project-specific rules trace the PA2 scope correction, PA3 contract approval and PA4 seed and test-first process. `995b1ac` aligns the seven local commands and both Node versions with CI. [Rules](AGENTS.md) · [Timeline with all five rules commits](HARNESS.md#rules-file-timeline) |
| 2. Gates that run and can fail | 25 | 19 | The seven gates passed on fresh exported candidate source. The local backend regression replay shows an actual historical failure and fix. Six controlled challenges additionally demonstrate nonzero exits and green restoration. The PA3 and PA4 Actions runs inspected passed. The final-tag transcript, Actions screenshot and a verified historical CI failure are still missing. [Gate inventory](HARNESS.md#gates) · [Candidate output](checks/gates-candidate.txt) · [Failure evidence](checks/gates-failure-replay.txt) |
| 3. Self-review: what the harness caught | 25 | 23 | Four rows across PA2, PA3 and PA4 name the problem, check, fix and relevant rule. The PA4 encoded-ID regression was caught by the local backend integration gate. The original assertion returned 500 instead of 400 at `0b366ae` and passed unchanged at `1f88739`. [Self-review](HARNESS.md#self-review) · [Replayed output](checks/gates-failure-replay.txt) |
| 4. AI-LOG.md for the whole project | 20 | 17 | The root log grew across PA2–PA5 and has commits from both members. The earlier entries are retained. The audit added dated findings and checked the PA3 checkpoint against the current log. Actual submitted ZIPs were unavailable for comparison, and some historical entries have thin human-review evidence. [AI log](AI-LOG.md) · `ffcdced`, `722bad9`, `45edf2d` |
| 5. Human gates | 10 | 8 | The record distinguishes the users' PA2 and PA3 self-score choices and the PA4 fixture and push approvals from the assistant's execution. It records the limits of the disposable database, schedule, result and CV exercises. No retained implementation task is evidenced, and final delivery decisions remain open. [Human gates](HARNESS.md#human-gates) · [Checkpoint log](AI-LOG.md#2026-12-04--verify-the-approved-github-checkpoint) · [Environment example](server/.env.example) |
| 6. Commit history of the harness | 5 | 4 | The PA4 rules, initial dossier and log are distinct at `23620da`, `1ae7b7c` and `a6a6779`. Backend quality scripts and workflow were recorded in `9af86ca` and `4176b38`. The PA3 gate setup at `a2ac631` combined workflow and local configuration. Final packaging with `.git` is pending. [Gate history](HARNESS.md#gates) · [Rules timeline](HARNESS.md#rules-file-timeline) |
| **Total** | **100** | **85** | |

## What we did not manage

The gate rehearsal records the candidate source. A fresh copy of the eventual `final` commit still needs the submission transcript at `checks/gates-final.txt`. The Actions screenshot is missing. The reviewed PA3 and PA4 Actions runs are green, and a historical red Actions run remains unverified. The six controlled failures demonstrate the gates locally. The actual past submission ZIPs and a team-retained implementation task were unavailable as additional evidence.

If the team adopts this total, the PA5 ZIP name will be `24127099-24127510_85.zip`. This draft belongs at the PA5 archive root as `SELF_ASSESSMENT_REPORT.md`.
