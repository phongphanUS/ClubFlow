# Interview Scheduling - execution results

8 November 2026, Asia/Saigon. Checks performed by the Codex assistant. Initial test design was written before schedule.html. Results apply to script-disabled localhost; direct-folder verification remains outstanding. No student testing, persistence or public submission is claimed.

| Case | Result | Observation / evidence |
| --- | --- | --- |
| SC01 | PASS | Independent script-disabled load and accessibility tree identify date/settings and 15/20/30 options. |
| SC02 | PASS | Browser tree and source/CSV show A01-A04 with 1 Proposed / 2 Conflict / 1 Unassigned. |
| SC03 | PASS | Expanded native resource disclosure exposes distinct people, qualifications and availability. |
| SC04 | PASS | A01/A02 visibly share S01 at 09:00-09:20; source interval audit confirms overlap. |
| SC05 | PASS | A04 remains Shortlisted; S03 availability and extension reason visible. |
| SC06 | PASS | Native Generate reached #draft-schedule with all sample query values. |
| SC07 | PASS | Resolve, Open A02 and Edit A02 reached their exact named sections. |
| SC08 | PASS | Assign Slot reached #assign-A04 and its availability/window explanation. |
| SC09 | PASS | Both Save Changes buttons reached #corrected-draft; four Proposed and A05 Rejected explicit. |
| SC10 | PASS | Expanded alternate check names I01/A01/A04, rooms and hypothetical S03 availability; confirmation natively disabled. Repair link exercised. |
| SC11 | PASS | Expanded alternate check names A101/A02/A03 and distinct qualified interviewers; confirmation disabled. Repair link exercised. |
| SC12 | PASS | Source interval audit: four 20-minute assignments fit both parties and room availability; all three resource-overlap lists empty; adjacency accepted. |
| SC13 | PASS | Actual browser accessibility tree exposes baseline approval as disabled with three blocker categories; disabled semantics inspected rather than attempting an unavailable action. |
| SC14 | PASS | View ready-to-confirm sample and Review confirmation summary both reached #confirmation-summary; prerequisites visible. |
| SC15 | PASS | Native Confirm reached #confirmed-example; browser exposes four Confirmed rows and four disabled editing/regeneration buttons. |
| SC16 | PASS | Actual native download content exactly matched baseline UTF-8 CSV. schedule-export.json |
| SC17 | PASS | Native forward/back traversal index -> review -> schedule -> review -> index; correct URLs recorded in schedule-actions.json. Localhost scope only. |
| SC18 | PASS | Exact 360/768/1280 clientWidth equals scrollWidth; no protruding elements; 16px body. |
| SC19 | PASS | Actual accessibility inspection plus source label/heading audit; visible solid skip-link focus and Enter to main; no visible target below 44px; nine computed color pairs >=4.5. Broader final keyboard pass remains stage 5. |
| SC20 | PASS | Actual W3C file upload named schedule.html, vnu 26.11.4; no errors or warnings. validator-schedule.txt |
| SC21 | PASS | Three full-page script-disabled screenshots with resources and conflict examples expanded. |
| SC22 | PASS | Descriptive page commit `587a544` contains the page, matching export, test design, guide/log and actual evidence. |

## Source identity

- schedule.html SHA-256: `a8e7204b02b1178879a79f4dcb58f3ff5e541ce16ed03cd6bfd1d2295d59ac9c`
- styles.css SHA-256: `1840b7b14408347cef2f0e1556c99f0e72ec3c9c6e25d8b3e18743d57bd85667`
- assets/timetable-draft.csv SHA-256: `e5a0c0fd9211695178ade34991609b8797dec1542358cdc7e9c6e0efe64cdbde`

## Responsive captures

- screenshots/schedule-360.png: 360 x 13148, JavaScript disabled.
- screenshots/schedule-768.png: 768 x 8504, JavaScript disabled.
- screenshots/schedule-1280.png: 1280 x 7753, JavaScript disabled.

Nine computed color pairs passed; minimum 5.09:1. Source data assertions are recorded in schedule-source.json and are distinct from native actions in schedule-actions.json.

## Actual automation limitations

Two new-tab attempts timed out attaching the webview. Reused existing assistant preview tab 6. A long action batch timed out and reset the automation session; an initial reacquisition also timed out. After connection recovery, all required generation/edit/assignment/confirmation actions were repeated in smaller batches, with actual states saved. The validator initially showed automatic security verification, which completed without CAPTCHA interaction or bypass; the real file was then uploaded. Browser script/viewport overrides were restored. No layout defect was observed in the recorded three-width measurements; no defect was invented.

Direct-file testing and the final integrated pass remain pending. The nine captures now exist, but final stage-5 acceptance is not implied by stage-specific checks.

## Stage-4 handoff

22/22 schedule cases passed within the stated localhost/static scope. Commit `587a544` records the scheduling page. Direct-file testing and stage-5 integrated checks remain pending; these 22 cases do not claim full assignment completion.
