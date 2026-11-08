# Interview Scheduling - test design

Prepared before schedule.html authoring on 8 November 2026. Assistant-performed checks; every initial case is NOT RUN. Execute with scripts disabled on localhost. Direct-file checking remains separately outstanding because of the previously observed browser URL restriction.

Fixture: CF-2026, closed 5 November, interviews 10 November 2026; default 09:00-10:00 / 20 minutes. Four shortlisted A01-A04; 1 Proposed, 2 Conflict, 1 Unassigned. Corrected example completes A05 review as Rejected, extends window to 10:40, moves A02 and assigns A04. Alternate examples never mutate the baseline.

| ID | Action/input | Expected result | Initial result |
| --- | --- | --- | --- |
| SC01 | Open independently | Correct title/h1, shared campaign/date, settings 15/20/30; default 20 | NOT RUN |
| SC02 | Reconcile four draft records | A01-A04 only; statuses sum 1+2+1=4 | NOT RUN |
| SC03 | Compare resources | Distinct S/I identities, qualified interviewers, visible availability and existing rooms | NOT RUN |
| SC04 | Inspect applicant overlap | A01/A02 share S01 09:00-09:20; both Conflict | NOT RUN |
| SC05 | Inspect A04 | Shortlisted but Unassigned; S03 10:00-10:40 outside draft window | NOT RUN |
| SC06 | Generate Draft Schedule | Native form reaches fixed #draft-schedule; no arbitrary computation claim | NOT RUN |
| SC07 | Edit A02 / Resolve pair | Correct labelled inputs and before/after, A02 moves to 09:20 | NOT RUN |
| SC08 | Assign Slot A04 | Labelled inputs; window extension and valid S03/I01/A101 at 10:00 | NOT RUN |
| SC09 | Save Changes from both forms | #corrected-draft; four Proposed and explicit A05 Rejected; unconfirmed | NOT RUN |
| SC10 | Inspect interviewer check | A01/A04 share I01 09:00, different rooms; hypothetical S03 availability explicit; disabled approval, repair link | NOT RUN |
| SC11 | Inspect room check | A02/A03 share A101 09:20; different students/interviewers; disabled approval, repair link | NOT RUN |
| SC12 | Check corrected intervals | Qualified, both parties available, room available; no shared-resource overlap; adjacent A01/A03 valid | NOT RUN |
| SC13 | Attempt blocked approval | Native disabled button; A01/A02, A04 and A05 blockers visible | NOT RUN |
| SC14 | Open confirmation summary | Closed, no Pending, four valid assignments, date/duration/count/consequences explicit | NOT RUN |
| SC15 | Confirm valid sample | Native form reaches #confirmed-example; exact same four rows Confirmed; controls disabled | NOT RUN |
| SC16 | Download timetable | Actual local CSV equals named baseline four rows/date/statuses | NOT RUN |
| SC17 | Traverse three screens forward/back | Native relative targets exist and correct screen opens with JS off | NOT RUN |
| SC18 | Check 360/768/1280 | Exact viewport/scroll widths, no protrusion, long labels wrap; 16px body | NOT RUN |
| SC19 | Keyboard/semantics/targets/colors | One h1, landmarks, sequential headings, labels, visible focus, 44px targets, >=4.5 contrast | NOT RUN |
| SC20 | W3C file upload | Actual schedule.html result zero errors; record warnings | NOT RUN |
| SC21 | Capture final widths | Three full-page script-disabled schedule-width.png images | NOT RUN |
| SC22 | Audit records and Git | Honest guide/log/prompt/tracking and descriptive page commit; no persistence/student-test claim | NOT RUN |

Keep actual results separately in schedule-checks.md. No source assertion substitutes for native browser activation or W3C upload. No claim of direct-file verification follows from localhost checks.
