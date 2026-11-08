# Integrated prototype checks - stage 5

8 November 2026 (Asia/Saigon). Performed by the Codex assistant. Scope: final local HTTP preview with JavaScript disabled. This is not a student acceptance record or a claim that the complete assignment is ready for submission.

## Outcome and remaining condition

All nine localhost page/width combinations passed. The integrated keyboard flow, current-source interaction evidence, fixture reconciliation, text contrast, semantics, local assets and eight Fix these items passed the checks below. No interface defect was observed and no application source/CSS change was necessary.

Task 5.1 explicitly requires direct-folder execution. The previously observed browser tool URL policy blocks file://; no retry via another control mechanism or workaround was attempted. Tasks 5.1 and 2.3 therefore remain unchecked despite the localhost passes. Follow direct-file-checklist.md for the missing manual checks. Do not call the entire stage or offline requirement complete.

## Final nine-case localhost matrix

JavaScript disabled before page loading; fresh independent document load per page. Review initially has A05 open. Extra native resource/conflict disclosures are collapsed in these final screenshots and remain accessible. The earlier per-page captures/reports describe their historical inspection states; final-evidence-manifest.json now identifies the current nine PNGs and source hashes.

| Page | Requested / actual width | scrollWidth | Overflow / short visible targets / missing labels | Body |
| --- | --- | --- | --- | --- |
| index | 360 / 360 | 360 | None / none / none | 16px |
| index | 768 / 768 | 768 | None / none / none | 16px |
| index | 1280 / 1280 | 1280 | None / none / none | 16px |
| review | 360 / 360 | 360 | None / none / none | 16px |
| review | 768 / 768 | 768 | None / none / none | 16px |
| review | 1280 / 1280 | 1280 | None / none / none | 16px |
| schedule | 360 / 360 | 360 | None / none / none | 16px |
| schedule | 768 / 768 | 768 | None / none / none | 16px |
| schedule | 1280 / 1280 | 1280 | None / none / none | 16px |

Raw observations: final-browser-matrix.json. Accessibility trees: final-index-accessibility.txt, final-review-accessibility.txt and final-schedule-accessibility.txt. Every page has one h1, sequential headings, associated labels and header/nav/main/footer. Review remains stacked at 360/768 and side by side at 1280; no overlay or overflow masking was introduced.

## Keyboard and computed design checks

final-keyboard.json records actual Enter activation across campaign preview, application links, individual review/return, scheduling generation, assignment edit/save, ready summary, confirmation and return to review. Space opened and closed the local A01 CV. The other application-specific interactions retain the matching unchanged-source evidence in review-actions.json and schedule-actions.json; this audit does not mislabel those earlier activations as new runs.

final-focus.json records three consecutive Tab stops on each page at 360px: skip link, brand, then first workflow link. Every sampled focus had a solid outline and a rectangle completely inside the viewport. This complements the per-page keyboard/native-control checks; it is not a screen-reader certification or a claim that every possible keystroke was exhaustively enumerated.

Body text is 16px throughout. All representative computed text/button/badge/notice pairs in the nine current viewport observations passed 4.5:1; minimum 5.09:1. The exact colors and ratios are in final-browser-matrix.json. The shared spacing tokens and 48rem/70rem breakpoints remain unchanged. Local UI/UX lookup reinforced visible focus and unobscured controls; no script framework or style redesign was added.

## Current-source feature and control audit

See final-feature-audit.md for all three-screen requirement names, the 22-row control matrix and the eight Fix these items. Source assertions confirmed all relative file/fragment/form targets exist, unique IDs, no scripts/remote dependencies/empty-hash links, labelled native controls, and no forbidden overflow masking or !important. Six exported applications reconcile to five students and 4/1/1 statuses; only the four Shortlisted IDs enter the timetable. Timetable rows agree with the inspected baseline. The previous interval audit still matches the unchanged source/export: applicant/interviewer/room conflicts are genuine, corrected intervals satisfy qualifications/availability and adjacency is not overlap.

## W3C and capture correspondence

No HTML was edited during this stage. Each current HTML SHA-256 matches its earlier per-page execution report and actual W3C file-upload result. All three genuine responses identify their file and report no errors or warnings. They are retained rather than represented as new uploads. The shared stylesheet also remains unchanged. final-evidence-manifest.json lists current source hashes, checker versions and all nine refreshed screenshot dimensions/hashes. The PDF reference images are excluded from that manifest.

## Actual corrections and limitations

- Corrected the shared checklist introduction and guard summaries that still described scheduling as NOT RUN after its actual stage-4 checks. The Git history retains the earlier planning state.
- A local audit first failed while decoding Vietnamese evidence with Windows' default encoding. Rerunning in UTF-8 mode passed; no HTML or data was changed to hide the error. This was a verification-helper issue, not an interface defect.
- Trimmed trailing whitespace from exported accessibility text before the Git check, without changing observations.
- Browser JavaScript and viewport overrides were restored after checks; no deployment, external submission, score, team roster or student-performed test was invented.

## History and handoff

The initial rules commit and descriptive campaign/review/schedule commits are present. Responsive/accessibility audit commit `3cb9774` records this stage's measurements, refreshed captures, documentation correction and feature reconciliation. It does not imply direct-file acceptance. Team/template input, self-assessment and packaging remain stage 6, which has not started.

OpenSpec handoff: 23/30 complete. Tasks 5.2-5.5 complete; tasks 2.3 and 5.1 remain unchecked for direct-file execution. Stage 6 has not started.
