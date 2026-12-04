# Self-assessment — PA5

Draft for team review. The score reflects the evidence currently in Git and the verified GitHub Actions checkpoint.

Submitted by:

- 24127099 — Phan Tuấn Phong
- 24127510 — Nguyễn Kim Thiên Phước

**Proposed total: 73 / 100**

| Criterion | Maximum | Claimed | Evidence and limits |
| --- | ---: | ---: | --- |
| 1. The rules file and how it changed | 15 | 13 | `AGENTS.md` is project-specific. Its history spans PA2 `c3acdf1` and `2a07523`, PA3 `7ded8eb` and PA4 `23620da`. The timeline links the stage-review rule to the PA2 scope correction and the PA4 test-first and seed rules to the handoff log. The exact local commands and configuration still need alignment across the rules, dossier and final run. [Rules](AGENTS.md) · [Timeline](HARNESS.md#rules-file-timeline) |
| 2. Gates that run and can fail | 25 | 15 | Format, lint, tests and the client build have documented commands and successful local runs. Both jobs passed at remote checkpoint `e12e808`. Local backend tests have red and green commits, including the malformed-ID regression `0b366ae` → `1f88739`. Final fresh-copy gate output, the Actions screenshot and a verified red Actions run are missing. Several gate rows lack a documented failure. [Gate inventory](HARNESS.md#gates) · [Checkpoint run](https://github.com/phongphanUS/ClubFlow/actions/runs/47180511014) |
| 3. Self-review: what the harness caught | 25 | 18 | The self-review table traces a PA2 scope mistake to `2a07523` and PA3 browser findings to `ff85117` and `3505573`. The PA4 encoded-ID 500 caught by an HTTP assertion is documented later in the dossier and in the AI log. It has yet to be incorporated in the self-review table with the applicable rule. [Self-review](HARNESS.md#self-review) · [PA4 application log](AI-LOG.md#2026-12-04--implement-application-submission-and-access) |
| 4. AI-LOG.md for the whole project | 20 | 17 | The root log covers PA2, PA3 and PA4 and grew through commits by both members. The PA3 checkpoint's log content is retained at current HEAD. Entries name requests, concrete changes, rejections and checks. Some entries have thin human-review evidence. The team has yet to compare the log against the actual prior submitted ZIPs. [AI log](AI-LOG.md) · `ffcdced`, `722bad9`, `45edf2d` |
| 5. Human gates | 10 | 6 | Rules require approval for pushing, publishing and submission and prohibit committing real CVs and secrets. The log records the authorized fast-forward to `e12e808` and the verified run. The dossier needs named responsibility for other irreversible actions and an evidenced task the team kept. The environment example contains placeholders and local marking defaults. [Human gates](HARNESS.md#human-gates) · [Checkpoint log](AI-LOG.md#2026-12-04--verify-the-approved-github-checkpoint) · [Environment example](server/.env.example) |
| 6. Commit history of the harness | 5 | 4 | The PA4 rule, initial dossier and log have distinct commits `23620da`, `1ae7b7c` and `a6a6779`. Backend gate and workflow work was recorded in `9af86ca` and `4176b38`. The PA3 initial gate commit `a2ac631` combines workflow and local gate configuration. The final tag and archive remain pending. [Gate history](HARNESS.md#gates) · [Rules timeline](HARNESS.md#rules-file-timeline) |
| **Total** | **100** | **73** | |

## What we did not manage

The repository has a verified green PA4 checkpoint. It has no verified red Actions run in the evidence reviewed for this draft and no run at the current submission candidate. The dossier still needs per-gate failure references, the automated self-review incident in its table, and named human-gate records. The fresh-copy gate transcript, Actions screenshot and `final` tag are pending. No hypothetical incident is claimed as historical evidence.

If the team adopts this total, the PA5 ZIP name will be `24127099-24127510_73.zip`. This draft belongs at the PA5 archive root as `SELF_ASSESSMENT_REPORT.md`.
