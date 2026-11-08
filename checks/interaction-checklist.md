# No-JavaScript interaction checklist

Prepared on 8 November 2026 before stylesheet/page authoring. Source of expected behavior: the reviewed change's design.md, decision 2. This checklist defines future browser checks; it is not a passing browser-test report.

Run each applicable check with JavaScript disabled at 360, 768 and 1280 CSS pixels, directly from the folder. Check pointer and keyboard activation, exact record/campaign identity, visible results and local destinations. Stage 2 has actual localhost campaign results below; direct-file inspection is blocked by the browser tool's URL policy and remains outstanding. See index-checks.md and index-browser.json. Other-screen results remain NOT RUN.

| ID | Control / activation | Required local target | Expected visible result | Verification / result |
| --- | --- | --- | --- | --- |
| C01 | Preview Campaign, anchor | index.html: #campaign-preview | Student-facing baseline campaign preview | PASS on script-disabled localhost: reached the matching sample section. Direct-file check pending. |
| C02 | Save as Draft, native GET submit with draft validation bypass | index.html#draft-example | Predefined draft summary, identified as a sample, with form return | PASS on script-disabled localhost: blank required name did not block the draft example; no persistence claimed. Direct-file check pending. |
| C03 | Publish Campaign, validated native GET submit | review.html#applications-list | Same campaign's predefined received applications | PASS for required-field blocking/focus/retention on localhost. Successful valid submission awaits review.html; direct-file check pending. |
| C04 | Applications, relative anchor | review.html#applications-list | Six baseline records | No navigation-created applicants or approvals. NOT RUN. |
| C05 | View date-error example, anchor | index.html: #campaign-errors | Specific sample date-order error and correction | PASS on script-disabled localhost: reached the explicitly illustrative date-order error section. Direct-file check pending. |
| C06 | Review, one anchor per application | review.html: #application-A01 through #application-A06 | Exact application's position, CV, statement and note | Check all six IDs; list and details remain readable. NOT RUN. |
| C07 | Close / Back to list, same-document anchor | review.html: #applications-list | List reached without page reload | Set native filter, visit details, return and compare selection. NOT RUN. |
| C08 | View CV, native disclosure | CV disclosure within each application detail | Fictional CV for that application | Open/close by keyboard and offline; no verification claim. NOT RUN. |
| C09 | Search / Apply Filters, sample GET form | review.html#filter-example | Labelled S01 sample with A01/A02 only | Activate, compare rows and retain explicit static-query boundary. NOT RUN. |
| C10 | Sort example, anchor | review.html: #sort-example | Six records in a labelled predefined order | Compare the actual sample timestamps with that order. NOT RUN. |
| C11 | Sample record-group navigation, anchors | review.html: #application-A01 and #application-A04 | First/second group of three records | Verify group labels and 6-record total; no fetched-page claim. NOT RUN. |
| C12 | Shortlist / Reject, per-application native submit buttons | review.html#decision-A01-shortlisted / #decision-A01-rejected, similarly A02-A06 | Named hypothetical outcome for the exact application | Expand this check to 12 activations; preserve baseline totals and other applications. NOT RUN. |
| C13 | Continue to Interview Scheduling, relative anchor | schedule.html#draft-schedule | A01-A04 baseline draft | Compare baseline Shortlisted IDs; no Pending/Rejected candidate. NOT RUN. |
| C14 | Generate Draft Schedule, native GET submit | schedule.html#draft-schedule | Labelled predefined draft and its own settings | Compare date, window and duration; no arbitrary computation claim. NOT RUN. |
| C15 | Edit A02 / Resolve A01-A02, anchors | schedule.html: #edit-A02 / #resolve-A01-A02 | Assignment inputs and before/after example | Check IDs, S01 overlap and valid non-overlapping repair. NOT RUN. |
| C16 | Assign Slot for A04, anchor | schedule.html: #assign-A04 | Inputs and need to extend the window | Check S03/I01 availability and room against sample assignment. NOT RUN. |
| C17 | Save Changes, sample native GET submit | schedule.html#corrected-draft | Four-row corrected unconfirmed example | Verify all assignments, A05 completed review and separate baseline counts. NOT RUN. |
| C18 | Approve and Confirm in default draft, disabled button | No enabled submission | Visible Conflict/Unassigned/Pending blockers | Pointer/keyboard must not confirm the baseline draft. NOT RUN. |
| C19 | View ready-to-confirm sample, anchor | schedule.html: #confirmation-summary | Separate valid summary and consequences | Account for all reviews/eligible IDs; no baseline bypass. NOT RUN. |
| C20 | Confirm sample schedule, native GET submit in valid example only | schedule.html#confirmed-example | Matching read-only Confirmed example | Verify IDs/times/resources; editing/regeneration disabled. NOT RUN. |
| C21 | Export Applications / Timetable, relative asset links | assets/applications-sample.csv / assets/timetable-draft.csv | Fixed baseline exports | Compare all rows/counts/dates/statuses, offline. NOT RUN. |
| C22 | Previous screen, relative anchors | index.html#campaign-form / review.html#applications-list | Preceding screen | Traverse full forward/backward flow directly from the folder. NOT RUN. |

## Conflict examples and shared guards

These are planned checks, not extra baseline draft rows:

- Applicant: A01/A02 share S01 at 09:00-09:20; both Conflict; different rooms/interviewers do not fix it. NOT RUN.
- Interviewer: in the explicitly separate fixture, A01/A04 share I01 at 09:00-09:20 in different rooms; S03's hypothetical matching availability is visible; confirmation blocked. Restore A04 to 10:00-10:20 and S03 availability to 10:00-10:40. NOT RUN.
- Room: in the separate fixture, A02/A03 share A101 at 09:20-09:40 with different students/interviewers; confirmation blocked. Return A02 to A102. NOT RUN.
- Adjacent slots: end at 09:20 followed by start at 09:20 is not an overlap. NOT RUN.
- Baseline totals stay 6 applications / 5 students / 4 Shortlisted / 1 Pending / 1 Rejected, and the draft stays 1 Proposed / 2 Conflict / 1 Unassigned. NOT RUN.
- Page content exists before any navigation; no inert enabled control, bare #, missing target, clipped list/detail, false verification label or unsupported success claim. NOT RUN.

Required final evidence additionally includes the nine viewport captures, real overflow/target/contrast/accessibility observations and three genuine W3C results. This file alone does not satisfy those requirements.
