# Self-assessment — PA5

Draft for team review. The score reflects the evidence available during the dossier audit.

Submitted by:

- 24127099 — Phan Tuấn Phong
- 24127510 — Nguyễn Kim Thiên Phước

**Proposed total: 91 / 100**

| Criterion | Maximum | Claimed | Evidence and limits |
| --- | ---: | ---: | --- |
| 1. The rules file and how it changed | 15 | 14 | The project-specific rules trace the PA2 scope correction, PA3 contract approval and PA4 seed and test-first process. `995b1ac` aligns the seven local commands and both Node versions with CI. [Rules](AGENTS.md) · [Timeline with all five rules commits](HARNESS.md#rules-file-timeline) |
| 2. Gates that run and can fail | 25 | 21 | All seven gates passed from a fresh local clone of `01cac88` with offline installs, 8/8 client and 44/44 backend tests. [Fresh-clone output](checks/gates-score-review.txt) The local backend regression replay shows an actual historical failure and fix. Six controlled challenges additionally demonstrate nonzero exits and green restoration. The PA3 and PA4 Actions runs inspected passed. The authenticated Actions screenshot shows all five runs green. The final-tag transcript and a historical red run remain outstanding. [Actions history](checks/ci-runs.png) [Gate inventory](HARNESS.md#gates) · [Candidate output](checks/gates-candidate.txt) · [Failure evidence](checks/gates-failure-replay.txt) |
| 3. Self-review: what the harness caught | 25 | 25 | Four rows across PA2, PA3 and PA4 name the problem, check, fix and relevant rule. The PA4 encoded-ID regression was caught by the local backend integration gate. The original assertion returned 500 instead of 400 at `0b366ae` and passed unchanged at `1f88739`. [Self-review](HARNESS.md#self-review) · [Replayed output](checks/gates-failure-replay.txt) |
| 4. AI-LOG.md for the whole project | 20 | 19 | The root log grew across PA2–PA5 and has commits from both members. The earlier entries are retained. The audit added dated findings and checked the PA3 checkpoint against the current log. The supplied PA2 and PA3 archive logs now match the beginning of the current log after line-ending normalization. `a7d3275` restored an eight-line PA3 entry from the archive's own Git blob. Some early entries disclose reconstruction. [Archive verification](HARNESS.md#archived-ai-logs) [AI log](AI-LOG.md) · `ffcdced`, `722bad9`, `45edf2d` |
| 5. Human gates | 10 | 8 | The record distinguishes the users' PA2 and PA3 self-score choices and the PA4 fixture and push approvals from the assistant's execution. It records the limits of the disposable database, schedule, result and CV exercises. No retained implementation task is evidenced, and final delivery decisions remain open. [Human gates](HARNESS.md#human-gates) · [Checkpoint log](AI-LOG.md#2026-12-04--verify-the-approved-github-checkpoint) · [Environment example](server/.env.example) |
| 6. Commit history of the harness | 5 | 4 | The PA4 rules, initial dossier and log are distinct at `23620da`, `1ae7b7c` and `a6a6779`. Backend quality scripts and workflow were recorded in `9af86ca` and `4176b38`. The PA3 gate setup at `a2ac631` combined workflow and local configuration. Final packaging with `.git` is pending. [Gate history](HARNESS.md#gates) · [Rules timeline](HARNESS.md#rules-file-timeline) |
| **Total** | **100** | **91** | |

## What we did not manage

The gate rehearsal records the candidate source. A fresh copy of the eventual `final` commit still needs the submission transcript at `checks/gates-final.txt`. The Actions screenshot is included at `checks/ci-runs.png`. The reviewed PA3 and PA4 Actions runs are green, and a historical red Actions run remains unverified. The six controlled failures demonstrate the gates locally. The supplied archive comparison covers PA2 and PA3. Evidence of a team-retained implementation task remains incomplete.

If the team adopts this total, the PA5 ZIP name will be `24127099-24127510_91.zip`. This draft belongs at the PA5 archive root as `SELF_ASSESSMENT_REPORT.md`.
