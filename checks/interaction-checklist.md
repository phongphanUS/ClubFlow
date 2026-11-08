# No-JavaScript interaction checklist

Prepared on 8 November 2026 before stylesheet/page authoring. Source of expected behavior: the reviewed change's design.md, decision 2. This checklist defines future browser checks; it is not a passing browser-test report.

All 22 rows now have actual assistant-performed localhost results with JavaScript disabled, including stage-4 scheduling. Final integrated keyboard/layout/source reconciliation is in final-checks.md and final-feature-audit.md. Direct-file inspection remains outstanding under the browser tool URL policy. Review and scheduling test plans preserve their initial NOT RUN records separately.

| ID | Control / activation | Required local target | Expected visible result | Verification / result |
| --- | --- | --- | --- | --- |
| C01 | Preview Campaign, anchor | index.html: #campaign-preview | Student-facing baseline campaign preview | PASS on script-disabled localhost: reached the matching sample section. Direct-file check pending. |
| C02 | Save as Draft, native GET submit with draft validation bypass | index.html#draft-example | Predefined draft summary, identified as a sample, with form return | PASS on script-disabled localhost: blank required name did not block the draft example; no persistence claimed. Direct-file check pending. |
| C03 | Publish Campaign, validated native GET submit | review.html#applications-list | Same campaign's predefined received applications | PASS on script-disabled localhost: required-field blocking and valid Publish submission to six unchanged review records. Direct-file check pending. |
| C04 | Applications, relative anchor | review.html#applications-list | Six baseline records | PASS on script-disabled localhost: Applications opened review.html#applications-list with unchanged baseline records. |
| C05 | View date-error example, anchor | index.html: #campaign-errors | Specific sample date-order error and correction | PASS on script-disabled localhost: reached the explicitly illustrative date-order error section. Direct-file check pending. |
| C06 | Review, one anchor per application | review.html: #application-A01 through #application-A06 | Exact application's position, CV, statement and note | PASS on localhost: all six Review links revealed the correct readable in-flow details with scripts disabled. |
| C07 | Close / Back to list, same-document anchor | review.html: #applications-list | List reached without page reload | PASS on localhost: Pending filter selection survived Review A02 and Back to list without reload. |
| C08 | View CV, native disclosure | CV disclosure within each application detail | Fictional CV for that application | PASS on localhost: all six local CVs opened by pointer and closed/opened/closed by keyboard; no remote CV resource. |
| C09 | Search / Apply Filters, sample GET form | review.html#filter-example | Labelled S01 sample with A01/A02 only | PASS on localhost: native sample filter opened S01 result with exactly A01/A02; baseline total stayed 6. |
| C10 | Sort example, anchor | review.html: #sort-example | Six records in a labelled predefined order | PASS on localhost: visible newest-first result showed A06/A05/A04/A03/A02/A01 in matching timestamp order. |
| C11 | Sample record-group navigation, anchors | review.html: #application-A01 and #application-A04 | First/second group of three records | PASS on localhost: group links reached A01/A04; both labelled groups account for all six baseline records. |
| C12 | Shortlist / Reject, per-application native submit buttons | review.html#decision-A01-shortlisted / #decision-A01-rejected, similarly A02-A06 | Named hypothetical outcome for the exact application | PASS on localhost: all 12 ID/outcome activations matched; each retained the full baseline ID/status set. |
| C13 | Continue to Interview Scheduling, relative anchor | schedule.html#draft-schedule | A01-A04 baseline draft | PASS on script-disabled localhost: review Continue opened the four-row schedule draft. |
| C14 | Generate Draft Schedule, native GET submit | schedule.html#draft-schedule | Labelled predefined draft and its own settings | PASS: native Generate reached the fixed draft with actual date/window/duration. |
| C15 | Edit A02 / Resolve A01-A02, anchors | schedule.html: #edit-A02 / #resolve-A01-A02 | Assignment inputs and before/after example | PASS: Edit/Resolve/Open A02 reached labelled fields and the valid before/after example. |
| C16 | Assign Slot for A04, anchor | schedule.html: #assign-A04 | Inputs and need to extend the window | PASS: Assign reached A04 fields and S03/I01/room/window explanation. |
| C17 | Save Changes, sample native GET submit | schedule.html#corrected-draft | Four-row corrected unconfirmed example | PASS: both native Save buttons reached the separate four-Proposed draft with A05 review explicitly complete. |
| C18 | Approve and Confirm in default draft, disabled button | No enabled submission | Visible Conflict/Unassigned/Pending blockers | PASS: browser exposes native disabled approval and visible A01/A02, A04, A05 blockers. |
| C19 | View ready-to-confirm sample, anchor | schedule.html: #confirmation-summary | Separate valid summary and consequences | PASS: both summary links reached the valid separate sample and consequences. |
| C20 | Confirm sample schedule, native GET submit in valid example only | schedule.html#confirmed-example | Matching read-only Confirmed example | PASS: native Confirm reached matching four-row Confirmed example; editing/regeneration natively disabled. |
| C21 | Export Applications / Timetable, relative asset links | assets/applications-sample.csv / assets/timetable-draft.csv | Fixed baseline exports | PASS on localhost: actual native application and timetable downloads matched their respective fixed local assets. |
| C22 | Previous screen, relative anchors | index.html#campaign-form / review.html#applications-list | Preceding screen | PASS on localhost: complete three-screen forward/back links. Direct-file verification remains pending. |

## Conflict examples and shared guards

The following guards were checked against the final unchanged fixture and browser examples; they are not extra baseline draft rows:

- Applicant: A01/A02 share S01 at 09:00-09:20; both Conflict; different rooms/interviewers do not fix it. PASS on localhost/source audit; direct-file verification remains pending.
- Interviewer: in the explicitly separate fixture, A01/A04 share I01 at 09:00-09:20 in different rooms; S03's hypothetical matching availability is visible; confirmation blocked. Restore A04 to 10:00-10:20 and S03 availability to 10:00-10:40. PASS on localhost/source audit; direct-file verification remains pending.
- Room: in the separate fixture, A02/A03 share A101 at 09:20-09:40 with different students/interviewers; confirmation blocked. Return A02 to A102. PASS on localhost/source audit; direct-file verification remains pending.
- Adjacent slots: end at 09:20 followed by start at 09:20 is not an overlap. PASS on localhost/source audit; direct-file verification remains pending.
- Baseline totals stay 6 applications / 5 students / 4 Shortlisted / 1 Pending / 1 Rejected, and the draft stays 1 Proposed / 2 Conflict / 1 Unassigned. PASS on localhost/source audit; direct-file verification remains pending.
- Page content exists before any navigation; no inert enabled control, bare #, missing target, clipped list/detail, false verification label or unsupported success claim. PASS on localhost/source audit; direct-file verification remains pending.

Required final evidence additionally includes the nine viewport captures, real overflow/target/contrast/accessibility observations and three genuine W3C results. This file alone does not satisfy those requirements.

Stage-4 conflict audit: PASS in expanded browser examples and source interval checks for shared S01, I01 and A101. Corrected rows have no overlaps; adjacency is valid. No baseline counts changed. See schedule-checks.md and schedule-source.json. The final integrated audit is in final-checks.md; its direct-file requirement remains outstanding.
