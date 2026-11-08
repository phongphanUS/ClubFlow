# Tasks

Implementation tracking: apply was explicitly authorized on 8 November 2026. Mark a box only after its work and stated verification are complete. Work one numbered stage at a time and present its result before proceeding, unless the user explicitly changes that preference. Each stage includes its own checks and documentation; the final stage rechecks integration and packaging. Complete the documentation checkpoint in 1.1-1.3 before stylesheet/page authoring. Planning validation alone does not complete implementation tasks.

## 1. Foundation and truthful project records

- [x] 1.1 Reconcile the preliminary AGENTS.md with the reviewed static HTML/plain-CSS design and concrete no-JavaScript interaction matrix; verify relative links, spacing, breakpoints, semantic constraints, prohibited shortcuts and stage checkpoints, distinguishing the accepted plan from the assistant's premature assumptions.
- [x] 1.2 Append the actual subsequent prompts/decisions to brief.md and initialize English AI-LOG.md entries for exploration, proposal, rubric audit and this approved revision; verify original Vietnamese quotations, attributed English explanations, tool/request/Changed/Rejected/checks and the stop/step-by-step correction without inventing a technical failure or describing OpenSpec checks as browser validation.
- [x] 1.3 Complete the pre-interface documentation checkpoint; verify AGENTS.md matches the accepted interaction contract, brief.md contains actual decisions including the Git clarification, AI-LOG.md covers work already performed, and a per-control checklist records activation, target, visible result and no-JavaScript verification before any stylesheet or page is authored.
- [x] 1.4 Establish styles.css with shared spacing/type/color/control tokens and mobile-first 48rem/70rem layout rules; verify CSS has no external imports, !important, fixed page width or overflow masking, and measure the proposed body/button contrast pairs at 4.5:1 or higher.
- [x] 1.5 Create the English PROTOTYPE.md outline with the six rubric sections, selected opening/network instructions and fixture/interaction notes; verify team identities and the missing course template remain explicit pending inputs rather than invented content, then present the foundation for review.

## 2. Campaign setup page

- [x] 2.1 Build index.html with the Executive shell, one h1, complete labelled campaign fields and department/position/quota/description/requirement content; verify all campaign-setup spec fields and a long position title are readable with JavaScript disabled.
- [x] 2.2 Implement the matrix's concrete campaign preview, draft-example destination, native Publish submission and date-error example; with scripts disabled verify preview/draft/error controls reach their real sections, required-field submission is blocked, the valid Publish action names review.html, and arbitrary edits are not described as saved or cross-field validated (successful cross-page submission is checked in 3.4).
- [ ] 2.3 Check index.html directly from the folder at 360/768/1280 for viewport width, overflow, clipping, long labels and 44px phone targets; inspect keyboard/Accessibility semantics, obtain a genuine zero-error W3C file-upload result and capture its three screenshots, leaving any unresolved check visibly open.
- [x] 2.4 Document the campaign screen, native/static limits and actual checks in PROTOTYPE.md and AI-LOG.md; verify the next target is the planned relative review.html path, record that cross-page navigation awaits the later page, and make a descriptive campaign-page commit before presenting this stage.

Stage-2 verification note: task 2.3 remains open for direct-file browser inspection, blocked by the assistant browser tool's file:// URL policy. The actual localhost 360/768/1280 checks, native interactions, three full-page captures and genuine zero-error W3C upload result are recorded in checks/index-checks.md. Commit ac92991 contains the implemented campaign page and its evidence. Cross-page navigation awaits review.html in stage 3.

## 3. Application review page

- [x] 3.1 Build review.html with correct page identity, six realistic application records, five unique applicants, labelled list controls and counts of four Shortlisted/one Pending/one Rejected; verify IDs/status totals, closing date and positions against the design fixture and campaign page.
- [x] 3.2 Implement the matrix's application details/CV, notes, per-ID decision destinations, sample filter/sort/record-group controls and local sample CSV; with scripts disabled activate each enabled control and verify its named result, the S01 filter has only A01/A02, Review/Close retains native selections, decision examples do not alter baseline totals/eligibility, and all local targets exist.
- [x] 3.3 Check review.html independently with JavaScript disabled at 360/768/1280, including the list with details open; verify no overlay obscures either, no overflow, correct headings/labels/focus, 44px phone targets and genuine zero-error W3C validation, then capture its three screenshots.
- [x] 3.4 Update PROTOTYPE.md and AI-LOG.md with actual review behavior, static limitations and evidence; verify native Publish submission and Applications open review.html from index.html, return navigation works, and the planned schedule.html target is explicitly awaiting stage 4, then make a descriptive review-page commit and present the stage.

## 4. Interview scheduling page

- [x] 4.1 Build schedule.html with the shared campaign/date, date/window/duration controls, visible qualifications/availability/room resources and four shortlisted draft rows; verify duration choices 15/20/30, the default 20-minute assignments and absence of Pending/Rejected candidates.
- [x] 4.2 Add the A01/A02 real shared-applicant conflict, A04 reasoned Unassigned state, relevant Edit/Resolve/Assign/Generate/Save controls and native example sections; verify the default summary is exactly one Proposed, two Conflict and one Unassigned, the S/I identities are disjoint, and adjacent slots are not called conflicts.
- [x] 4.3 Add separate interviewer-overlap and room-overlap examples using the design's fixture variations; verify shared I01 blocks A01/A04, shared A101 blocks A02/A03, both examples show affected IDs and blocked confirmation, the hypothetical S03 availability is explicit, their repairs are valid, and baseline counts remain unchanged.
- [x] 4.4 Implement the matrix's generation/edit/resolve/assign/corrected-draft destinations and separate confirmation summary/Confirmed destination; with scripts disabled activate each enabled control and verify the named content appears, all four corrected assignments and A05's completed review are explicit, default confirmation is natively disabled and the Confirmed example disables editing/regeneration.
- [x] 4.5 Add a state-labelled local timetable export and review return link; verify exported IDs/times/statuses match the named example and traverse the complete setup-review-scheduling flow forward/backward with scripts disabled and no missing file or empty-hash destination.
- [x] 4.6 Check schedule.html independently at 360/768/1280 with JavaScript disabled for content, overflow, long labels, keyboard/Accessibility semantics, 44px phone targets and genuine zero-error W3C validation; capture its three screenshots and keep any unavailable check open.
- [x] 4.7 Update PROTOTYPE.md and AI-LOG.md with schedule states, all three conflict checks, actual interaction results and sample-export limits; compare ready/confirmed fixtures against every prerequisite, make a descriptive scheduling-page commit and present the stage.

## 5. Integrated responsive and accessibility pass

- [ ] 5.1 Run the final nine-case matrix directly from the folder, measuring requested versus actual viewport width, document scrollWidth/clientWidth and protruding elements; fix observed layout defects without masking overflow and save the actual observations in checks/ with page/width attribution.
- [x] 5.2 Inspect the full cross-page keyboard/Accessibility flow and computed body text, phone target sizes and text/button contrast; fix actual issues and record meaningful names, one-h1/heading order, visible labels, focus, 16px body text and measured contrast rather than claiming semantics from W3C alone.
- [x] 5.3 Audit every three-screen feature, every row of the no-JavaScript interaction matrix and all eight Fix these items against final HTML/assets; verify actual control activation/results, dates, titles, list/details readability, counts, applicant/interviewer/room overlap and adjacent-slot checks, separate roles, absent verification claims and original footer content, with traceable observations in checks/.
- [x] 5.4 Refresh genuine W3C results and any of the nine full-page no-JavaScript screenshots affected by corrections; verify required filenames, final-source correspondence and complete coverage, distinguishing reference-PDF renders from browser evidence.
- [x] 5.5 Update affected documentation and AI-LOG.md with actual findings/corrections or named passing checks; make a descriptive responsive-pass commit containing the real changes/evidence, verify per-page history and present the verified prototype for review without claiming student acceptance.

## 6. Assessment and local submission package

- [x] 6.1 Obtain the actual team names/IDs and course self-assessment template when available, finalize all six English PROTOTYPE.md sections and check every link/evidence reference; verify no identity placeholders or unexplained static behavior remain in the proposed final submission.
- [x] 6.2 Prepare English SELF_ASSESSMENT_REPORT.md with one evidence-backed row per rubric criterion, maxima 20/25/20/10/10/10/5 and unfinished-work notes; verify arithmetic and evidence, disclose any missing course template/check, and obtain the team's score review before finalizing the ZIP total.
- [x] 6.3 Audit the repository and Git log against the deliverables, ensuring the initial rules commit, one descriptive commit per page and real responsive-pass commit exist under truthful authorship; verify the four required English documents, three pages/CSS, nine screenshots and three validator results are present.
- [ ] 6.4 Create the correctly named ZIP outside the packaged repository using the supplied ascending student IDs and reviewed total, with one enclosing project folder and hidden .git included; inspect its entries for required files and excluded node_modules, then extract to a temporary location and verify local opening and relative navigation.
- [x] 6.5 Present the local archive, reviewed self-assessment and any remaining limitations; verify no Classroom submission or public deployment occurred and only mark implementation tasks complete when their stated checks actually passed.

## Workflow follow-up

- Review these planning artifacts before starting apply; apply begins only on a new explicit user instruction.
- Keep OpenSpec task boxes accurate as each authorized stage is completed; do not mark implementation complete merely because planning validation passes.
- Archive with the OpenSpec archive workflow only after implementation/evidence are complete and the user asks to finalize; do not archive during proposal creation.
- Classroom submission remains the user's action, due 9 November 2026 at 22:00 Asia/Saigon per the assignment.

Packaging verification note (8 November 2026): task 6.4 has passed ZIP assembly, hidden .git/entry/byte inspection, extraction, extracted Git integrity and relative-target existence. It remains unchecked because browser direct-file opening/navigation has not been verified under the previously observed URL policy restriction. Tasks 2.3 and 5.1 likewise remain open. The approved 91-point archive is presented locally with these limits; no external submission or OpenSpec archival occurred.
