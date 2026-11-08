# Submission readiness audit - stage 6

Date: 8 November 2026 (Asia/Saigon). Performed by Codex. This is a repository readiness audit, not an archive validation or a record of Classroom submission.

## Supplied roster and course templates

| Full name | Student ID |
| --- | --- |
| Phan Tuấn Phong | 24127099 |
| Nguyễn Kim Thiên Phước | 24127510 |

The roster was supplied explicitly by the user. It is present in PROTOTYPE.md and SELF_ASSESSMENT_REPORT.md; no team identity was inferred from Git or fictional applicants. Ascending IDs are 24127099-24127510.

SELF_ASSESSMENT_REPORT template (1).pdf was read in full. Its example assignment/weights were adapted to the actual PA2 seven-criterion rubric. The report includes one submitted-by line per member, Total I claim, the four-column Criterion/Max/I claim/Evidence table, What I did not manage, and What I would do differently. Proposed total 91/100 is arithmetically verified but not team-approved.

AILOG-Template.txt was read. All twelve task entries in AI-LOG.md now expose dated headings and Tool/Asked for/Kept/Changed/Rejected fields, with additional actual checks and limitations retained. The template reconciliation was made during stage 6; reconstructed planning history and assistant-performed tests are still identified honestly. The original log is preserved in Git history.

## Actual checks

| Check | Result and evidence |
| --- | --- |
| Three pages, local CSS and rules | PASS: index.html, review.html, schedule.html, styles.css, AGENTS.md exist at repository root |
| Four English submission documents | PASS for presence and current structure: PROTOTYPE.md, brief.md, AI-LOG.md, SELF_ASSESSMENT_REPORT.md; report score review remains pending |
| Six prototype guide sections / team | PASS: sections 1-6, actual roster and explicit native/static limits; all local Markdown evidence links resolve |
| Self-assessment rows | PASS for draft structure: seven maxima 20/25/20/10/10/10/5, proposed values 19/24/19/9/6/9/5, sum 91; every row has concrete evidence; draft status and unfinished work explicit |
| AI-log course-template fields | PASS: twelve dated task entries, each with all five requested fields; no invented student corrections/acceptance |
| Current page/source identities | PASS: current HTML/CSS hashes correspond to checks/final-evidence-manifest.json; no application source changed in stage 6 |
| Nine final screenshots | PASS: all required filenames, dimensions and bytes match the final manifest |
| Three W3C results | PASS: genuine file-upload results name their respective page and report no errors/warnings; current source identities match |
| Initial rules commit | PASS: c3acdf1 is the root commit and contains AGENTS.md |
| One descriptive commit per page | PASS: ac92991 contains index.html; 90fc254 contains review.html; 587a544 contains schedule.html |
| Responsive audit commit | PASS: 3cb9774 contains the actual integrated report/evidence and refreshed captures |
| Authentic local history | PASS: configured contributor retained; no member participation fabricated; git fsck completed successfully |
| Hidden Git metadata | PASS for repository presence: .git/HEAD and .git/objects exist. ZIP inclusion is not yet verified |
| Package selection | Planned inclusion of repository files and hidden .git; exclude node_modules, tmp, .venv, __pycache__, submission and existing ZIPs. Temporary authoring helpers are not runtime dependencies |
| Direct-file / offline browser checks | NOT VERIFIED: tasks 2.3 and 5.1 remain unchecked; direct-file-checklist.md remains NOT RUN |
| Team score review | PENDING: proposal 91/100, not yet approved |
| Final ZIP and extraction | NOT RUN: no final archive exists; do not describe this inventory as a passing ZIP/entry/opening check |

## Inventory snapshot and packaging plan

submission-inventory.json is a preparation-time path/size snapshot, including hidden Git metadata. It has 283 candidate files, including 198 Git metadata files, before the assessment/readiness commits. These counts will change with further commits and are not a promised final ZIP entry count. Rebuild the inventory from the final working folder at packaging time.

Conditional proposed filename: `24127099-24127510_91.zip`, only if the team approves 91. The final archive must live outside D:/PA2, contain one enclosing PA2/ repository folder with .git, include the working-folder documents/templates/reference assets, and omit the listed development caches. Use a ZIP routine that includes hidden files; do not use git archive or GitHub Download ZIP. After creation, inspect entries and compare extracted bytes/paths, then record the separate direct-opening result honestly.

## Remaining work and boundaries

The roster/template/guide task and repository/history/presence audit are complete. Self-assessment task 6.2 remains pending team review; 6.4/6.5 remain pending actual archive creation/verification/presentation. Direct-file tasks 2.3/5.1 remain unresolved independently. No public deployment, Classroom submission, Git history rewrite or made-up testing occurred.
