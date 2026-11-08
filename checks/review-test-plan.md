# Application Review - test design

Prepared before authoring review.html on 8 November 2026 (Asia/Saigon). This is a test plan, not passing evidence. Every case starts NOT RUN. Record actual results and evidence in review-checks.md and review-browser.json after execution; leave failures and unavailable checks explicit.

## Preconditions and fixed test data

- Static HTML/plain local CSS; JavaScript disabled before page load. Test review.html independently on localhost at 360, 768 and 1280 CSS pixels.
- Direct-file browser access is blocked by the assistant's browser-tool URL policy. Do not attempt to bypass that restriction; record direct-folder verification as outstanding. This limitation is separate from the achievable localhost checks.
- Campaign CF-2026, Mosaic Creative Club, applications 20 October-5 November 2026; review reference date 8 November; interviews 10 November.
- Baseline records: A01/S01 Content Shortlisted; A02/S01 Communications Shortlisted; A03/S02 Events Shortlisted; A04/S03 Content Shortlisted; A05/S04 Communications Pending; A06/S05 Events Rejected.
- Expected totals: 6 applications, 5 unique applicants, 4 Shortlisted, 1 Pending, 1 Rejected. Include one long fictional Vietnamese name.
- Detail, CV and decision examples must identify the application ID. Decisions are hypothetical previews and do not mutate the baseline list or scheduling eligibility.

## Functional and data cases

| ID | Action / input | Expected observable result | Initial result |
| --- | --- | --- | --- |
| RV01 | Open review.html directly, without visiting setup first | Correct Application Review title/h1, campaign, closing date and all six baseline records are present with scripts disabled | NOT RUN |
| RV02 | Reconcile list IDs, students and statuses | Exactly A01-A06, five distinct student IDs; status counts 4/1/1; displayed statistics agree | NOT RUN |
| RV03 | Activate Review for each of A01-A06 | Reaches the exact application's readable details, position, status, statement and note; no overlay obscures the list | NOT RUN |
| RV04 | Change a native filter selection, open a detail, then Back to list | Same-document navigation returns to the list and preserves the selection; this is not a claim of live filtering | NOT RUN |
| RV05 | Open and close each application's View CV disclosure by keyboard | Matching fictional applicant/application CV appears and closes without scripts or remote resources | NOT RUN |
| RV06 | Activate Apply Filters for the predefined S01 sample | A clearly labelled sample result shows only A01/A02; the six-record baseline statistics remain unchanged; arbitrary-query processing is not claimed | NOT RUN |
| RV07 | Activate Sort example | A labelled six-record order agrees with visible submission timestamps; baseline records are unchanged | NOT RUN |
| RV08 | Activate first/second sample group navigation | Reaches the first application of the A01-A03 or A04-A06 group; ranges account for all six records without claiming fetched pages | NOT RUN |
| RV09 | Activate Shortlist and Reject for each of A01-A06 (12 activations) | Correct ID/position and requested hypothetical outcome appear; no persistence, acceptance or confirmed interview is claimed | NOT RUN |
| RV10 | Compare A01/A02 before and after an individual decision preview | Same student, two positions and independent IDs/notes; the other application's baseline status and both scheduling IDs stay unchanged | NOT RUN |
| RV11 | Open/download assets/applications-sample.csv | Existing local UTF-8 CSV has the same six IDs, students, names, positions, departments, submission times and statuses as the baseline | NOT RUN |
| RV12 | From setup activate Applications; return through Campaign | Correct relative review/index targets open with scripts disabled; campaign context agrees | NOT RUN |
| RV13 | From a valid setup form activate Publish Campaign | Native submission opens review.html#applications-list with predefined records; it does not create applicants or approve applications | NOT RUN |
| RV14 | Inspect Continue to Interview Scheduling | Relative target is schedule.html#draft-schedule and baseline handoff names only A01-A04; actual navigation waits for stage 4 | NOT RUN / stage-4 dependency |

## Responsive, semantic and evidence cases

| ID | Action / input | Expected observable result | Initial result |
| --- | --- | --- | --- |
| RV15 | At 360/768/1280 measure clientWidth, scrollWidth and protruding elements, with details open | Exact requested width, no page-level horizontal overflow or clipped/covered list/details; long name/title wraps. Smaller widths stack regions; wide layout uses side-by-side regions | NOT RUN |
| RV16 | At 360 inspect standalone anchors/buttons/summaries and use keyboard focus/skip navigation | Targets at least 44px tall; visible focus; sensible reading order; native interactions remain usable | NOT RUN |
| RV17 | Inspect headings, landmarks, labels and accessibility names | One h1, no skipped heading level, appropriate header/nav/main/footer; every input/select/textarea has a visible associated label; CV/status controls have meaningful names | NOT RUN |
| RV18 | Inspect computed body size and representative body/button/status colors | Body at least 16px; text/button pairs at least 4.5:1; status labels remain understandable without color alone | NOT RUN |
| RV19 | Upload final review.html to the W3C Nu checker | Actual file-upload result names review.html and reports zero errors; preserve raw result as checks/validator-review.txt or .png | NOT RUN |
| RV20 | Capture each final page width with JavaScript off | Full-page review-360.png, review-768.png, review-1280.png correspond to final source; preserve a separate overview if helpful | NOT RUN |
| RV21 | Review content against the relevant Fix these items | Shared dates, correct page title, readable list/details, consistent totals, distinct roles, no unsupported verification claims or copied legal/support footer | NOT RUN |
| RV22 | Audit documentation, task boxes and Git handoff | Actual outcomes/limitations recorded; descriptive page commit; no student tests or completed scheduling file invented | NOT RUN |

## Completion rules

- A planned case is not a passed case. Retest a failed case after a relevant correction, retaining the failure/correction history.
- Record tool limitations separately from application defects. Do not use generic source assertions as proof of actual native activation, screenshots or W3C validation.
- Do not add a backend, scripts or runtime dependencies to make these tests pass. The expected behavior is the reviewed native/static interaction contract.
- RV14 remains pending until the scheduling page is delivered. Direct-folder verification remains pending independently of localhost results. Neither dependency is hidden by a simulated success page.

## Execution record

The initial NOT RUN cells above preserve the pre-implementation plan. Actual stage-3 results and evidence are recorded separately in [review-checks.md](review-checks.md), [review-actions.json](review-actions.json), [review-browser.json](review-browser.json) and [review-navigation.json](review-navigation.json). Do not treat the original plan itself as proof of a passing check.
