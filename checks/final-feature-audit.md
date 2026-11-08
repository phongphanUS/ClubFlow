# Final three-screen feature and control audit

Current source identities are in final-evidence-manifest.json. Checked 8 November 2026 by the assistant. Browser evidence is scoped to localhost, JavaScript disabled. Existing per-control activations remain valid because the application HTML and CSS are unchanged; final integrated keyboard paths were additionally exercised. Direct-file navigation remains outstanding.

## Every three-screen requirement

| Screen | Requirement | Matching evidence |
| --- | --- | --- |
| index.html | Campaign identity and application period | index-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| index.html | Departments and recruitment positions | index-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| index.html | Draft and publication presentation | index-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| index.html | Student-facing preview | index-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| index.html | Continue to received applications | index-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| review.html | Campaign-specific application overview | review-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| review.html | Inspectable application records | review-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| review.html | Readable application details and CV | review-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| review.html | Independent screening decisions | review-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| review.html | Continue with eligible applications | review-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| schedule.html | Schedule context and generation inputs | schedule-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| schedule.html | Qualified people and available rooms | schedule-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| schedule.html | Auditable draft assignments and counts | schedule-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| schedule.html | Genuine and explained conflicts | schedule-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| schedule.html | Unassigned applications retain eligibility | schedule-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| schedule.html | Adjustment and saved-draft presentation | schedule-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| schedule.html | Confirmation prerequisites and summary | schedule-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| schedule.html | Confirmed schedules are read-only | schedule-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |
| schedule.html | Local timetable export and return navigation | schedule-checks.md; current source/targets reconciled; final-browser-matrix.json; final-keyboard.json for integrated paths |

## All 22 control rows

| ID | Control | Current actual evidence | Scope |
| --- | --- | --- | --- |
| C01 | Preview Campaign, anchor | index-checks.md / index-browser.json; same current HTML identity verified | PASS on localhost; direct-file pending |
| C02 | Save as Draft, native GET submit with draft validation bypass | index-checks.md / index-browser.json; same current HTML identity verified | PASS on localhost; direct-file pending |
| C03 | Publish Campaign, validated native GET submit | index-checks.md / index-browser.json; same current HTML identity verified | PASS on localhost; direct-file pending |
| C04 | Applications, relative anchor | index-checks.md / index-browser.json; same current HTML identity verified | PASS on localhost; direct-file pending |
| C05 | View date-error example, anchor | index-checks.md / index-browser.json; same current HTML identity verified | PASS on localhost; direct-file pending |
| C06 | Review, one anchor per application | review-actions.json / review-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C07 | Close / Back to list, same-document anchor | review-actions.json / review-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C08 | View CV, native disclosure | review-actions.json / review-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C09 | Search / Apply Filters, sample GET form | review-actions.json / review-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C10 | Sort example, anchor | review-actions.json / review-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C11 | Sample record-group navigation, anchors | review-actions.json / review-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C12 | Shortlist / Reject, per-application native submit buttons | review-actions.json / review-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C13 | Continue to Interview Scheduling, relative anchor | schedule-actions.json / schedule-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C14 | Generate Draft Schedule, native GET submit | schedule-actions.json / schedule-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C15 | Edit A02 / Resolve A01-A02, anchors | schedule-actions.json / schedule-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C16 | Assign Slot for A04, anchor | schedule-actions.json / schedule-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C17 | Save Changes, sample native GET submit | schedule-actions.json / schedule-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C18 | Approve and Confirm in default draft, disabled button | schedule-actions.json / schedule-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C19 | View ready-to-confirm sample, anchor | schedule-actions.json / schedule-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C20 | Confirm sample schedule, native GET submit in valid example only | schedule-actions.json / schedule-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |
| C21 | Export Applications / Timetable, relative asset links | schedule-actions.json / schedule-checks.md; review-actions.json; schedule-export.json; same current HTML identity verified | PASS on localhost; direct-file pending |
| C22 | Previous screen, relative anchors | schedule-actions.json / schedule-checks.md; same current HTML identity verified | PASS on localhost; direct-file pending |

## Eight Fix these items

| Item | Final observation and evidence |
| --- | --- |
| Shared dates | CF-2026 uses 20 October-5 November applications; 10 November interviews. Setup values, review closing date, scheduling header and export agree. |
| Correct page identity | Create Recruitment Campaign, Application Review and Interview Scheduling have distinct correct titles/h1s and current steps; final AX trees. |
| No obscuring review drawer | A05 detail is in normal document flow, stacked at 360/768 and beside list at 1280; final matrix/captures. |
| Correct counts | Six applications / five students / four Shortlisted / one Pending / one Rejected; draft 1 Proposed + 2 Conflict + 1 Unassigned = 4. CSV/source and previous native outcome checks agree. |
| Genuine conflict | A01/A02 share S01 09:00-09:20. Separate I01 and A101 overlaps name affected IDs and are blocked. Corrected intervals have no overlap; 09:20 adjacency valid. schedule-source.json and browser examples. |
| Separate roles | S01-S05 applicants differ from I01-I03 interviewers and Executive identity; visible resources and CSV IDs. |
| No unsupported verification | Source/content audit found no Verified Student / 100% verified or positive attachment/account-verification claims; CVs labelled fictional. |
| Original footer | Task-relevant ClubFlow/Mosaic text, no copied 2025 copyright or placeholder Privacy Policy/Terms/Support links. |

Static limits remain explicit. Decisions never silently alter baseline eligibility. Corrected/ready/Confirmed examples explicitly complete A05 review as Rejected and preserve all four Shortlisted IDs. Confirmed editing/regeneration is natively disabled. No arbitrary-input persistence/filtering/scheduling or notifications are claimed.
