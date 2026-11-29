# Self-assessment - PA#2

Status: USER-CONFIRMED SELF-ASSESSMENT. On 8 November 2026 (Asia/Saigon), the user confirmed "Chốt 91 đi" after reviewing the proposed score. The claimed total is 91/100. This is the team self-score confirmed in this conversation, not a prediction or award of marks by the lecturer.

Submitted by:

- 24127099 - Phan Tuấn Phong
- 24127510 - Nguyễn Kim Thiên Phước

Total I claim: **91 / 100**.

Template: SELF_ASSESSMENT_REPORT template (1).pdf, supplied by the user. Its assignment-example title/criteria were adapted to PA#2 and its actual seven rubric criteria; its example score of 78 was not copied. The required submitter lines, four-column evidence table, unfinished-work section and reflection are included.

## Criterion-by-criterion assessment

| Criterion | Max | I claim | Evidence |
| --- | ---: | ---: | --- |
| Three linked screens that trace back to the ClubFlow brief | 20 | 19 | [index.html](index.html), [review.html](review.html), [schedule.html](schedule.html); [19 screen requirements, 22 controls and eight Fix these items](checks/final-feature-audit.md); [actual three-screen keyboard flow](checks/final-keyboard.json), [valid native Publish](checks/review-navigation.json). All main-flow file/fragment targets exist. Six applications/five students and four eligible scheduling IDs reconcile. Predefined sample behavior is labelled; no arbitrary persistence/filtering/scheduling is claimed. Direct-file navigation has not yet been verified. |
| Responsive at 360, 768 and 1280 px | 25 | 24 | [Final nine-case measurements](checks/final-browser-matrix.json), [nine full-page PNGs and source identities](checks/final-evidence-manifest.json), [phone keyboard focus](checks/final-focus.json). Every requested width matched clientWidth/scrollWidth, with no detected protrusion, visible standalone target below 44px or missing field label; long content wraps and wide layouts change. These are JavaScript-disabled localhost checks, not proof of direct-file/offline execution. |
| Semantic, valid HTML | 20 | 19 | Genuine W3C file-upload results: [index](checks/validator-index.txt), [review](checks/validator-review.txt), [schedule](checks/validator-schedule.txt), all zero errors and warnings; [current-source correspondence](checks/final-evidence-manifest.json). [Actual accessibility trees and semantic observations](checks/final-checks.md), [keyboard activations](checks/final-keyboard.json): one h1, sequential headings, header/nav/main/footer, native controls and associated visible labels. The team still needs its own direct-file/browser review. |
| Design you can check | 10 | 9 | [Shared plain CSS](styles.css), [documented spacing and breakpoints](PROTOTYPE.md), [computed text/button/status pairs](checks/final-browser-matrix.json). Body text is 16px, sampled contrast minimum 5.09:1, one spacing scale, no framework/remote font/import/!important/overflow masking. No claim that every possible browser/font setting was exhaustively tested. |
| The brief and the rules file | 10 | 6 | [Actual ordered prompts and attributed decisions](brief.md), [root rules](AGENTS.md), first rules commit `c3acdf1`, reviewed foundation commit `2a07523`. The original request did not itself enumerate the full spacing, breakpoint and semantic never-list; these details were proposed by the assistant and approved later. The premature initial setup and the student's stop/step-by-step correction remain disclosed. This claim reflects that limitation instead of presenting the later assistant consolidation as the original student brief. |
| AI-LOG.md | 10 | 9 | [Task-specific AI log](AI-LOG.md), with tool/request/Changed/Rejected/checks; actual automation issues and stale-document corrections; [stage-5 observations](checks/final-checks.md). No interface defect was invented when the scoped checks found none. Checks were performed by the assistant; this is not evidence that the student personally performed them. |
| Commit history | 5 | 5 | Initial rules `c3acdf1`; campaign `ac92991`; review `90fc254`; scheduling `587a544`; integrated responsive/accessibility pass `3cb9774`. Each contains the corresponding real files/evidence and descriptive message, under configured authentic authorship. The local .git exists. Archive inclusion of .git and extracted Git integrity passed; see [package checks](checks/package-checks.md). Direct-file browser opening remains unverified. |
| **Total** | **100** | **91** | **19 + 24 + 19 + 9 + 6 + 9 + 5 = 91. User confirmed 91/100 on 8 November 2026.** |

The claims for criteria 1-4 are within the rubric's highest bands based on the achieved localhost/W3C evidence. The points below each maximum are a calibration choice with direct-file verification still missing, not a fixed deduction prescribed by the lecturer or evidence of an observed overflow/HTML defect. The lecturer's own browser run takes precedence over these observations.

## What I did not manage

- Direct opening of all three HTML files from the folder, offline and with JavaScript disabled, is not verified. The assistant browser tool previously rejected file:// access; no workaround was used. [Nine-case manual checklist](checks/direct-file-checklist.md) remains NOT RUN. OpenSpec tasks 2.3 and 5.1 remain unchecked.
- The full team roster and both course templates have now been supplied and incorporated. The score has since been confirmed by the user; direct-file verification remains outstanding.
- The user confirmed the self-score of 91/100. No independently performed student browser-check results were supplied; assistant checks are not relabelled as student testing.
- The correctly named ZIP has been assembled, inspected and extracted; CRC, byte identity, Git integrity and relative target existence passed. Direct opening/navigation in the extracted folder through a browser remains unverified. No Classroom submission or public deployment has occurred.
- Live search/filter/sort, persistent notes/decisions, automatic scheduling and actual save/confirm/notification transactions are outside this reviewed static milestone approach. Native forms, local links and disclosures reach explicitly labelled predefined outcomes; these limitations are documented in PROTOTYPE.md and must be considered during team score review.

## Team review and finalization

Reviewing team: Phan Tuấn Phong (24127099) and Nguyễn Kim Thiên Phước (24127510). Reviewed score: 91/100, confirmed by the user with "Chốt 91 đi". Review date: 8 November 2026 (Asia/Saigon). Course-template reconciliation: completed against the supplied PDF.

Approved archive name: `24127099-24127510_91.zip`, with ascending student IDs and the confirmed total. The direct-file limitation remains disclosed; score approval did not supply the missing browser test or authorize Classroom submission.

## What I would do differently

Agree on the stack, constraints and stage checkpoint before the assistant writes project files. Keep the original requests separate from later assistant recommendations. Arrange direct-file and offline browser checks early enough to resolve tool limitations before the packaging stage. Review and explain the generated code as a team; assistant-performed checks do not replace that review. These reflections do not claim that either member already performed the missing checks.
