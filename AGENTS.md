# ClubFlow PA2 project rules

## Authority and staged work
- Follow the user's instructions and the active OpenSpec change `clubflow-pa2-prototype`. Read its proposal, specs, design and current tasks before implementation.
- The user explicitly requested step-by-step work. Complete one numbered task group, verify and present it, then wait for the next instruction before starting another group. A general apply request starts the next group; it does not cancel this preference.
- Stage order: foundation -> campaign setup -> application review -> interview scheduling -> integrated checks -> assessment/package.
- Finish the prompt/rules/AI-log checkpoint before authoring the first stylesheet or HTML page. Keep task boxes accurate; planning validation is not implementation completion.
- Historical note: the initial version of these rules was written prematurely by the assistant. The user later selected HTML/CSS, requested OpenSpec planning, approved the audit revisions and invoked apply. Preserve the initial Git commit and distinguish earlier assistant proposals from actual user instructions.

## Stack and delivery boundary
- Three static pages: `index.html`, `review.html`, `schedule.html`; one local `styles.css`; local fictional assets under `assets/`.
- Use plain HTML and CSS. No JavaScript, React, other JavaScript framework, CSS framework, CDN fonts, external runtime dependency or build step is planned.
- All initial content and sample records must be authored into HTML. Each file must open independently from the folder and remain readable offline with JavaScript disabled.
- Build the signed-in Executive's setup -> review -> scheduling flow for one club/campaign. No backend, real authentication, applicant submission/results pages, assessment pages, persistent storage, notifications or public deployment.
- Never add scripts or dependencies to get around a limitation. Surface an actual design conflict rather than silently expanding or dropping agreed behavior.

## Interaction contract
- Implement and verify every row of the no-JavaScript interaction matrix in `openspec/changes/clubflow-pa2-prototype/design.md`.
- Use relative file anchors for navigation and native forms/buttons for submissions. Every fragment names an existing element; never use a bare `#`, an idle enabled button or a JS-only action.
- Preview and details use real local destinations or native disclosures. Review/Back-to-list navigation must retain current native field selections by staying in the same document.
- Native GET example forms reach predefined labelled sample sections; query parameters are not processed. Do not claim arbitrary inputs were saved, filtered, scheduled or confirmed.
- Keep baseline totals and eligible application IDs separate from alternate decision/corrected/confirmed examples. Native required/type/range checks do not imply arbitrary cross-field date validation.
- Blocked confirmation and read-only editing controls must be natively unavailable with their reasons visible. Main-flow links must still open their proper files.
- CV previews and sample CSV exports are local, fictional and consistent with the state they name.

## Design and semantics
- Mobile first. Breakpoints: 48rem and 70rem. Verify at 360, 768 and 1280 CSS pixels.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48 and 64px through shared custom properties; body text at least 16px and approximately 1.5 line-height.
- Use a system sans-serif stack with Vietnamese support. Keep one consistent visual system and a clear primary task on each screen.
- Body/button text contrast must reach 4.5:1. Statuses need text labels, not color alone.
- Use header/nav/main/footer appropriately, one h1, sequential headings, visible associated labels, sensible fieldsets, keyboard operation and visible focus. Images need appropriate alternative text; decorative icons are hidden from assistive technology.
- Standalone links/buttons must be at least 44px tall at phone width. Keep focused elements unobscured.
- Never use a fixed page width, overflow-x:hidden or clipping to conceal a layout defect, !important, placeholder-only labels or hover-only essential content.
- The review list and details must remain readable together: stacked in normal flow on smaller screens, side by side only when space permits. No obscuring drawer overlay.
- A labelled, keyboard-accessible local table-scrolling region is the only permitted horizontal scrolling exception.

## Shared sample data
- Campaign `CF-2026`: applications 20 October-5 November 2026; review reference date 8 November; interviews 10 November. These are fictional fixture dates, not teacher-prescribed dates. Label the passage between phase snapshots.
- Default review: six applications, five unique students; A01-A04 Shortlisted, A05 Pending, A06 Rejected. A01/A02 belong to S01 in different positions.
- Default scheduling: uniform 20-minute slots in a 09:00-10:00 window; A01/A02 conflict through S01, A03 Proposed, A04 Unassigned. Counts: 1 Proposed + 2 Conflict + 1 Unassigned = 4.
- The corrected example explicitly completes A05's review as Rejected, moves A02 to a non-overlapping slot and extends the window to assign A04; all four shortlisted IDs remain present.
- Applicants S01-S05 and interviewers I01-I03 are distinct people. Include a long realistic Vietnamese name and long position title in the interface.
- Check qualification, both parties' availability and shared applicant/interviewer/room overlap for every example. Adjacent slots are not overlaps. Interviewer and room conflict-check examples are separate from baseline counts.
- Shortlisted is not accepted or confirmed. Only Shortlisted applications enter scheduling. Internal notes are Executive-only.
- Confirmation requires closed applications, all reviews completed and valid assignments for every shortlist without conflicts. The confirmed example makes campaign/application/schedule editing read-only and does not announce recruitment results.
- Never add unsupported student/attachment verification claims or copied template legal/support footers.

## Evidence and honest records
- Keep `PROTOTYPE.md`, `brief.md`, `AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md` in English; preserve actual Vietnamese user quotations as quotations with attributed English explanations where useful.
- Record actual prompts in order. Never turn assistant-authored constraints or translations into purported verbatim user instructions.
- Update AI-LOG per page/task with tool, request, Changed, Rejected and actual checks. Record real failures/corrections; never invent a defect or claim assistant checks were performed by the student.
- Check each page at all three widths with JavaScript disabled: actual viewport width, scroll width, protruding/clipped content, long labels, links, controls, keyboard/accessibility and phone target sizes.
- Save nine final full-page screenshots using `<page>-<width>.png`, and actual W3C file-upload results using `checks/validator-<page>.txt` or `.png`. No HTML exists yet at foundation; do not fabricate browser/W3C passes.
- Existing `checks/brief-page-*.png` files are source-PDF reference renders, not browser screenshots or validation evidence.
- Retest and refresh evidence affected by changes. An unavailable check remains incomplete.

## Git and submission
- Preserve the first rules commit. Make descriptive commits for each implemented page and the real responsive pass; use the actual configured contributor identity. Do not fabricate participation, backdate or rewrite history, or make empty commits to simulate work.
- The rubric does not require every team member to commit. Full team names/IDs still belong in PROTOTYPE.md; never infer them from a Git alias or email.
- Self-assessment has seven evidence-backed rows with maxima 20/25/20/10/10/10/5 and an accurate total. Do not assume full marks.
- Final ZIP contains one enclosing repository folder including hidden `.git`, local pages/assets, documents and evidence, excluding node_modules. Use supplied ascending student IDs and the team-reviewed score in its name.
- Never invent team details, results, evidence, commit authors or marks. Classroom submission and any publication require the user's own separate instruction; this change only prepares a local package.
