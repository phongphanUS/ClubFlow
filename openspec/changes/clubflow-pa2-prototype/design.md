# Design

## Context

See `proposal.md` for motivation and scope. The repository has no application pages, build configuration or existing main specs. It contains the two assignment PDFs, a slide link, OpenSpec scaffolding, preliminary `AGENTS.md`/`brief.md`, and three rendered reference pages in `checks/`. Those renders are not validation or browser evidence. The initial rules commit already exists; preserve it.

The user selected HTML/CSS and asked to proceed step by step through OpenSpec. The earlier assistant-authored rules include choices made before that selection; during apply, reconcile them with the accepted design rather than treating them as evidence of prior user approval.

Design is necessary because no-JavaScript content, three different layouts, linked fixture states and truthful prototype behavior are cross-cutting decisions.

## Goals / Non-Goals

**Goals:**
- Keep the deliverable directly openable from the folder and independently inspectable on each page.
- Make required states and controls visible as interface content with realistic domain relationships.
- Use native interactions for the behaviors the browser can provide without scripts.
- Establish explicit stage checkpoints so implementation can be reviewed one page at a time.
- Keep implementation, evidence and English documentation mutually consistent.

**Non-Goals:**
- Implement a stateful application in CSS, reproduce backend behavior with misleading static success messages, or add a script-based application later without a scope revision.
- Require the marker to execute a build, run a server, or follow a previous screen to populate data.
- Present planning completion as implementation, validation or student acceptance.

## Decisions

### 1. Three authored HTML documents and one shared local stylesheet

Use root `index.html`, `review.html`, `schedule.html` and `styles.css`. Store local fictional CV material and downloadable CSVs under `assets/`. Write the content into each HTML document; do not fetch fixtures. Use relative file paths throughout.

Plain CSS avoids installation and runtime styling dependencies, fits the user's selected stack, and makes the spacing system easy to inspect. React is not selected. A CDN framework or Tailwind runtime script would add dependencies and complicate the offline/no-JavaScript checks. Do not introduce either.

No JavaScript is planned. If native HTML cannot satisfy an interaction, represent its predefined state honestly and record the limit; adding JavaScript requires a separate reviewed scope decision and must never become necessary for marking.

### 2. Distinguish native behavior from static workflow examples

PA2 explicitly allows static HTML with JavaScript disabled. Interpret the three screens as a static interface prototype with realistic visible states, not as production persistence or arbitrary-input computation.

Every planned control has a concrete destination and observable result below. A fragment denotes an actual element ID in that file, never a bare `#`. Buttons that submit example forms use native GET submission; their local files do not process query parameters. Arbitrary edits are therefore not persisted or transformed into new data. State sections identify the predefined sample being shown, and the baseline campaign/list counts remain separate from alternate examples.

| Control | Native activation and target | Observable no-JavaScript result | Acceptance check |
| --- | --- | --- | --- |
| Preview Campaign | In-page anchor to `#campaign-preview` in index.html | Student-facing sample details, dates, positions and instructions | Activate with keyboard; preview is readable and matches baseline values |
| Save as Draft | Submit button to `index.html#draft-example`, bypassing required-field validation for draft demonstration | Labelled predefined draft summary and a return link to the form | Empty a required field, activate, and verify a draft example opens without claiming arbitrary input was saved |
| Publish Campaign | Native validated form submission to `review.html#applications-list` | The next screen's received-application sample for the same campaign | Empty a required field and verify blocked submission; restore it and verify the local review page opens |
| Applications | Relative anchor to `review.html#applications-list` | Baseline received applications | Verify it opens with scripts disabled without creating/approving applications |
| View date-error example | In-page anchor to `#campaign-errors` | Specific labelled sample date-order error, distinct from the valid baseline form | Verify erroneous sample dates and the correction are visible; do not claim arbitrary cross-field date validation |
| Review application | In-page anchor to `#application-A01` through `#application-A06` | Details for the exact application ID, in normal flow or a non-obscuring desktop region | Activate each link and compare ID/position/CV/statement/note |
| Close / Back to list | In-page anchor to `#applications-list` | Returns to the list without reloading the document | Change a native filter selection, visit details and return; selection is retained |
| View CV | Native disclosure in that application's detail region | Fictional CV preview for the named application | Open and close by keyboard with scripts/network disabled |
| Search / Apply Filters | Labelled sample filter form to `review.html#filter-example` | Predefined S01 result with exactly A01/A02, clearly identified as a sample | Activate and reconcile the two result rows; arbitrary queries are not advertised as supported |
| Sort example | In-page anchor to `#sort-example` | Explicitly labelled predefined order of the six baseline records | Compare submission timestamps with the shown order |
| Pagination | In-page anchors to `#application-A01` and `#application-A04`, labelling the two groups of three records | Jumps between the two labelled sample record groups while both remain accessible | Verify ranges/total and correct landing records; do not claim fetched or hidden pages |
| Shortlist Candidate / Reject | Separate buttons in the application's sample decision form, with targets `review.html#decision-A01-shortlisted` / `#decision-A01-rejected` and equivalent targets for A02-A06 | A labelled hypothetical outcome for that application ID and position | Verify the activated outcome exists and names only that ID; baseline totals and other applications remain explicitly unchanged |
| Continue to Interview Scheduling | Relative anchor to `schedule.html#draft-schedule` | Default draft containing A01-A04 | Reconcile the four shortlisted IDs against the baseline review list, not an alternate decision preview |
| Generate Draft Schedule | Native settings form to `schedule.html#draft-schedule` | Predefined draft, with its own displayed date/window/duration | Activate and check the fixed draft's settings; do not imply arbitrary settings were computed |
| Edit A02 / Resolve A01-A02 | In-page anchors to `#edit-A02` / `#resolve-A01-A02` | Labelled assignment fields and before/after resolution example | Check IDs, shared student, changed interval and unchanged valid assignments |
| Assign Slot for A04 | In-page anchor to `#assign-A04` | Assignment inputs and the reason the window must extend | Compare the sample assignment with S03/I01/room availability |
| Save Changes | Native sample-edit form to `schedule.html#corrected-draft` | Corrected, unconfirmed four-row example with its own summary | Verify all four assignments and explicit completed-review prerequisite; no persistent save is claimed |
| Approve and Confirm, default draft | Disabled native button with an adjacent blocker list | No confirmation action; Conflict, Unassigned and Pending blockers remain identified | Verify keyboard and pointer cannot submit the blocked draft |
| View ready-to-confirm sample | In-page anchor to `#confirmation-summary` | Separate fully reviewed, valid four-assignment sample and consequences | Verify its provenance differs from the blocked baseline and every prerequisite is accounted for |
| Confirm sample schedule | Native example form to `schedule.html#confirmed-example`, available only in the ready sample | Read-only Confirmed example with the same four valid assignments | Verify matching IDs/times and disabled editing/regeneration, without claiming a real transaction or notification |
| Export Applications / Export Timetable | Relative links to `assets/applications-sample.csv` / `assets/timetable-draft.csv` | Opens or downloads the fixed baseline records/draft | Compare IDs, rows, dates and statuses with the named baseline, not the alternate examples |
| Previous screen | Relative anchors to `index.html#campaign-form` or `review.html#applications-list` | Opens the preceding screen | Traverse forward/backward directly from the folder |

All targets must exist in the delivered three pages, and a same-file submission must actually reach its visible sample section in the marking browser. Required native interactions must be exercised, not merely inferred from the HTML. An idle button, text-only promise of a future feature or a JS-only handler does not satisfy this interaction contract. Native disclosures are the exception to the button-versus-link rule because their semantics are disclosure, not a transaction.

Keep the baseline list and each alternate result distinct. Decision previews do not change shortlist eligibility, counts or scheduling inputs; corrected/confirmed schedule examples have their own explicit review-state assumptions. Preview, CV and example content must remain accessible with JavaScript off. Show the current screen's main content on initial load; fragment navigation only locates additional content, never boots the page.

Native required/type/range validation does not enforce cross-field date ordering. Retain the visible date-error example and make that limit explicit in the prototype guide. This static demonstration contract is the proposed PA2 approach, not a lecturer ruling that every business operation may be inactive. Adding persistence, arbitrary-input filtering or scheduling computation would require an explicit scope revision. This revision defines observable demonstrations without adding those behaviors.

### 3. Use one documented fixture set and labelled phase snapshots

Sample campaign: one fictional student club, campaign ID `CF-2026`, applications open 20 October and close 5 November 2026, review reference date 8 November, interviews 10 November. These are proposed sample dates, not dates prescribed by the teacher.

The setup page represents preparation before opening. Review represents submissions received during the application period. Scheduling represents a later draft. Explain this passage of time so navigating does not appear to create applicants or change business state.

Default application fixture:

| Application | Student | Position | Screening status |
| --- | --- | --- | --- |
| A01 | S01 | Content | Shortlisted |
| A02 | S01 | Communications | Shortlisted |
| A03 | S02 | Events | Shortlisted |
| A04 | S03 | Content | Shortlisted |
| A05 | S04 | Communications | Pending |
| A06 | S05 | Events | Rejected |

There are six applications and five unique applicants: four Shortlisted, one Pending, one Rejected. Assign realistic fictional names at implementation, including a long Vietnamese name and long position title; retain the IDs. Interviewers I01/I02/I03 are separate people qualified for Content/Communications/Events, respectively. Availability and existing-room choices must be visible, not implicit.

Default draft: 10 November, 09:00-10:00, uniform 20-minute slots.

| Application | Time | Interviewer | Room | Status and reason |
| --- | --- | --- | --- | --- |
| A01 | 09:00-09:20 | I01 | A101 | Conflict with A02: same student S01 |
| A02 | 09:00-09:20 | I02 | A102 | Conflict with A01: same student S01 |
| A03 | 09:20-09:40 | I03 | A101 | Proposed |
| A04 | Not assigned | Not assigned | Not assigned | Unassigned: student available only 10:00-10:40, outside draft window |

All assigned applicants are available for their listed intervals. I01 is available 09:00-10:40, I02 and I03 09:00-10:00, and the two existing rooms 09:00-10:40. S01 and S02 are available 09:00-10:00. The draft counts are **1 Proposed + 2 Conflict + 1 Unassigned = 4**, not one conflict count per conflicting pair. A05 also blocks approval because screening is incomplete.

The separately labelled corrected/ready example extends the window to 10:40, moves A02 to 09:20-09:40 in A102, and assigns A04 to I01/A101 at 10:00-10:20. A01 and A03 retain their times. It explicitly illustrates A05 having completed review as Rejected, leaving four Shortlisted and two Rejected applications. Thus no shortlisted application disappears and no pending review is silently waived. The corrected draft has four Proposed rows; its confirmed example shows four Confirmed rows and unavailable editing controls. Do not display these phase examples as contradictory simultaneous totals.

The overlap rule is startA < endB and startB < endA for a shared student, interviewer or room. Adjacent slots are valid. Check this manually for these small fixtures; a production scheduling algorithm is not part of this static change.

Add two separately labelled conflict-check examples, not extra rows in the baseline draft:

| Check example | Fixture variation | Expected result and repair |
| --- | --- | --- |
| Interviewer overlap | In the corrected fixture, place A04 at 09:00-09:20 with I01 in A102 and give S03 matching availability in this example only; A01 remains with I01 in A101 at 09:00-09:20 | A01/A04 Conflict because I01 overlaps despite different applicants/rooms. Restoring A04 to 10:00-10:20 and S03's availability to 10:00-10:40 resolves it. |
| Room overlap | In the corrected fixture, move A02 to A101 at 09:20-09:40 while A03 is already there with I03 | A02/A03 Conflict because A101 overlaps despite different applicants/interviewers. Returning A02 to A102 resolves it. |

Show the altered availability explicitly in the interviewer-check example so the intended overlap is not confused with an unrelated availability failure. These examples each have their own affected-ID labels and blocked-confirmation indication. The main draft remains four rows with 1 Proposed / 2 Conflict / 1 Unassigned, and the corrected main example remains four Proposed rows. The browser check covers all three conflict types plus the adjacent-slot non-conflict.

### 4. Shared responsive layout and accessible visual language

Proposed visual defaults for review: light neutral background, dark ink, restrained teal primary actions and textual status badges. Use a local system sans-serif stack that supports Vietnamese. No imagery is necessary for the Executive workflow; use simple local decorative vectors only if helpful.

Use a spacing scale of 4, 8, 12, 16, 24, 32, 48 and 64 pixels through custom properties. Body text starts at 16px with approximately 1.5 line-height. Use consistent radii, borders and one primary visual task per page. Final palette values must be contrast-tested rather than assumed valid.

- Base/mobile: single-column content, wrapping always-visible navigation, stacked actions and a review details region in normal document flow.
- At 48rem: use two-column field groups and expanded summary layouts where space permits. Keep review stacked if list plus detail would become cramped.
- At 70rem: allow a persistent side navigation and side-by-side review list/details with shrinkable grid tracks. Campaign setup can place a summary beside its form.

Use flexible widths and max-widths instead of fixed page widths; ensure grid/flex children can shrink. Prefer wrapping card/grid rows for dense application and schedule content. If a real table is clearer, constrain its own labelled scrolling wrapper without masking whole-page overflow. Do not force a desktop drawer over the list on a phone.

Use skip navigation, one h1 per document, descriptive landmark labels, sequential headings, visible labels, native fieldsets, text error associations, visible focus and 44px minimum standalone targets. Default-expand critical detail content and make all other content reachable using native controls. Avoid hover-only information and animations that add no task value.

### 5. Evidence is an implementation output, not a planning assertion

The acceptance matrix is three pages multiplied by three widths, JavaScript disabled. For each final combination: verify the viewport width, scroll width, protruding elements, clipping and long labels. At phone width measure standalone link/button heights; at all widths inspect main-flow links, native controls, landmarks and heading/label names. Use the browser Accessibility pane and record what was actually checked. Measure body/button color contrast and check computed body size.

Upload each final HTML file to the W3C Nu checker and preserve the genuine response as `checks/validator-index.txt`, `validator-review.txt`, and `validator-schedule.txt` (or matching PNGs). Fix errors and rerun affected checks. No result is marked passed until the corresponding check actually completes. An outage becomes an explicit outstanding check.

Capture nine full-page images named `index-360.png` through `schedule-1280.png` in `screenshots/` after final edits. Regenerate captures affected by later changes. Keep the earlier PDF reference renders distinct from these deliverables.

Rubric traceability:

| Criterion | Acceptance evidence |
| --- | --- |
| Linked screens, 20 | Three files, feature mapping, actual navigation; domain fixtures and all eight Fix these checks |
| Responsive, 25 | Nine captures plus viewport/overflow/target measurements |
| Semantic/valid, 20 | Three genuine W3C results and accessibility inspection |
| Design, 10 | Shared scale, computed type, measured contrast and stylesheet review |
| Brief/rules, 10 | Original prompts accurately retained and current root rules |
| AI log, 10 | Per-task records of actual changes/rejections/checks |
| History, 5 | Existing initial rules commit, per-page commits and responsive-pass commit |

Fix these mapping: shared dates -> fixture set; wrong title -> page identity; obscuring drawer -> normal-flow/side-by-side detail; wrong counts -> row arithmetic; false conflict -> A01/A02 shared student; role overlap -> separate S/I identities; verification claims -> content audit; template footer -> original task-relevant footer.

### 6. Stage implementation and preserve truthful history

Use foundation, campaign page, review page, schedule page, responsive/accessibility pass and delivery as separate stages. Respect the user's step-by-step preference: after a stage's work and checks, present the result and wait for the next instruction before advancing to another stage. Do not interpret this planning request as apply authorization.

The foundation begins with a documentation checkpoint before stylesheet or page authoring: reconcile `AGENTS.md` with the accepted design and staged process; append the actual subsequent user prompts to `brief.md`; and start `AI-LOG.md` with exploration, proposal creation, rubric audit and this approved plan revision. Record original Vietnamese prompts verbatim alongside English explanations/translations where useful; do not present translations as verbatim prompts. Explicitly record the user's stop/step-by-step correction and the assistant's premature setup without inventing a technical failure. Planning-only revision does not itself edit these root documents or count these tasks complete.

Before the first page, verify the root rules match the accepted stack/no-JavaScript contract, the brief contains the actual decisions, and AI-LOG names the tool/request/Changed/Rejected/checks for work already done. A missing prompt record or stale rule remains unfinished foundation work. Thereafter update the log in each page/check stage instead of reconstructing it at hand-in. Use actual configured authorship, one meaningful commit per completed page and a commit for the real responsive pass. Preserve the initial rules commit; do not rewrite history or use empty commits to simulate work.

The English `PROTOTYPE.md` includes all six rubric sections. Final self-assessment has seven evidence-backed rows and the actual total; do not default to full marks. Use the course template when provided. Full team names/IDs and the reviewed total gate final ZIP naming, not the interface work. Package the enclosing repository folder including hidden `.git`; do not use GitHub Download ZIP or git archive. Inspect the archive contents and local relative paths. Leave Classroom submission to the user.

## Risks / Trade-offs

- [Static actions can be mistaken for working data operations] -> Use native interactions where feasible, clearly identify predefined states, and review the interaction matrix before implementation; do not claim live processing.
- [Duplicated fixture content drifts across pages/exports] -> Keep the fixture tables above as the checklist and reconcile IDs, dates, totals and exported rows in every relevant check.
- [Multiple scheduling examples look like inconsistent totals] -> Separate default, corrected and confirmed examples with explicit state headings and state-specific summaries/exports.
- [Review details become too narrow on tablet] -> Keep stacked flow until there is enough room for readable side-by-side tracks; test 768px explicitly.
- [Student logs overstate assistant checks or prompt quality] -> Attribute actions and prompts precisely, preserve missing evidence as missing, and make final scoring a team-reviewed step.
- [Team details/template are unavailable] -> Keep them pending; do not finalize a submission filename or claim a completed submission package.
- [W3C or browser tooling is unavailable] -> Keep verification tasks open and disclose the concrete limitation rather than writing replacement pass evidence.

## Migration Plan

No deployed system or stored data exists to migrate. Implement locally in the stated stages, validate completed pages, then package only after evidence and team details are complete. Roll back an unwanted implementation stage with an ordinary revert; preserve original references and historical commits. Do not publish, overwrite unrelated files or rewrite Git history.

## Open Questions

- Full team names and IDs are still needed for PROTOTYPE.md and the final archive name.
- The exact course self-assessment template has not been supplied; its required seven-criterion content is known from the rubric.
- The proposed visual palette and fictional display names can be refined at the foundation/page review checkpoints without changing the behavioral specs.
