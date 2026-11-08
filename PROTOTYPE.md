# ClubFlow PA2 - Prototype guide

Status: all three screens are implemented. All three delivered pages have passed script-disabled localhost checks at 360/768/1280 and actual W3C file-upload validation with no errors or warnings. Native Publish/Applications/return navigation and the three-screen forward/back flow have been checked on localhost. Direct-file browser verification remains outstanding under the browser tool's HTTP/HTTPS-only URL policy; preview checks do not prove direct-file opening.

## 1. Team

| Full name | Student ID |
| --- | --- |
| Phan Tuấn Phong | 24127099 |
| Nguyễn Kim Thiên Phước | 24127510 |

Roster supplied by the user on 8 November 2026. IDs are listed in ascending order. Git authorship remains the configured contributor; no participation is inferred or fabricated.

Course templates supplied in the working folder: SELF_ASSESSMENT_REPORT template (1).pdf and AILOG-Template.txt. The template originals and source assignment PDFs are excluded from the submission ZIP; their required content is incorporated into the four English deliverable documents. The report and log have been reconciled with their required fields. The user confirmed 91/100 on 8 November 2026; the approved ZIP name is 24127099-24127510_91.zip.

## 2. How to open it

After the page stages are complete, open `index.html` directly from the repository folder in a browser. You can also open `review.html` and `schedule.html` directly; neither screen will depend on a previous visit.

- No installation, build step, web server or network connection is planned.
- The shared CSS, sample exports and any attachments will be local; typography uses a system font stack.
- The static prototype is marked with JavaScript disabled. All main content and native interactions must remain available in that mode.
- All three HTML files exist and were inspected independently on the local HTTP preview. Direct-folder opening still needs separate verification.
- The development preview at http://127.0.0.1:8765/index.html was used for current browser checks. The final static submission does not require this server.

The interface represents one Executive's campaign at successive phases. Received applications are fictional submissions from the campaign's application period; moving to review does not create or approve them.

## 3. Screens

All three screens are implemented at the repository root. Native campaign-to-review submission and forward/back navigation through scheduling passed on localhost with JavaScript disabled.

| File | ClubFlow source screen | What the Executive will do or inspect | Planned main-flow destinations |
| --- | --- | --- | --- |
| `index.html` (implemented) | Create Recruitment Campaign | Campaign details, application dates/instructions, three positions, quotas, requirements, preview and draft/publication examples | Publish / Applications open `review.html#applications-list`; preview/draft/error links remain on index.html |
| `review.html` (implemented) | Application Review | Six records/five applicants, statistics, sample filter/sort/group controls, six detailed profiles, local fictional CV disclosures, notes, 12 outcome previews and a matching CSV export | Campaign opens `index.html#campaign-form`; Continue targets `schedule.html#draft-schedule`; details/outcomes stay on review.html |
| `schedule.html` (implemented) | Interview Scheduling | Shortlist-only draft, resources/availability, genuine conflicts, unassigned reason, adjustment examples, timetable export, blocked approval and valid confirmed example | Applications -> `review.html#applications-list`; edit/resolve/assign/confirmation examples remain on schedule.html |

The complete control contract is in [the design](openspec/changes/clubflow-pa2-prototype/design.md). [The interaction checklist](checks/interaction-checklist.md) distinguishes achieved localhost results from pending direct-file/final integrated checks. The [review test design](checks/review-test-plan.md) was written before its page; [actual results](checks/review-checks.md) are separate.

Planned baseline fixture: campaign CF-2026; applications 20 October-5 November 2026; review reference date 8 November; interviews 10 November. Six applications represent five students, with four Shortlisted, one Pending and one Rejected. A01/A02 belong to the same student in different positions. Scheduling uses only A01-A04, with one Proposed, two Conflict and one Unassigned row. Corrected/confirmed examples and interviewer/room conflict-check examples are explicitly separate states, not additional rows counted in the baseline.

## 4. Design choices

- Use original light-neutral surfaces, dark ink and restrained teal actions, with textual status badges and a clear main task on each screen. The brief's screenshots guide feature coverage, not the exact visual arrangement.
- Keep all navigation visible and wrapping on a phone rather than depend on a JavaScript hamburger menu. Expand to a side navigation when enough space is available.
- Stack review list/details at smaller widths; allow side-by-side columns only at the larger breakpoint. Avoid an overlay drawer that obscures the list.
- Use fictional Vietnamese display names, including Nguyễn Thị Hoàng Anh Phương in two independent applications, and the long editorial position title to check wrapping. These are sample profiles, not team-member identities or real applicant records.
- Distinguish baseline, hypothetical screening, corrected and Confirmed states. Keep counts, IDs and exports tied to the state they label.
- Use native local links, forms and disclosures for observable interactions with scripts disabled. All sample outputs remain clearly labelled; the prototype does not pretend to publish, save or notify in a real system.

All three screens have been checked at all three widths on localhost without horizontal overflow. Nine full-page script-disabled screenshots are in screenshots/. Review's selected A05 is open by default; other details/CVs/outcome examples use native disclosures and fragments. Layout is stacked at 360/768 and side by side at 1280. Scheduling uses wrapping assignment cards. Resources and both alternate conflict checks were expanded during its three captures.

## 5. Not wired yet

Campaign and review controls are implemented and checked on the local preview, including real native inter-page navigation, all six CV disclosures and all twelve application-specific outcome previews. Scheduling controls now reach the predefined draft, adjustments, corrected draft, summary and read-only Confirmed example; its native timetable download matches the baseline CSV. Authentication, account settings, logout, applicant submission/results and interviewer assessments remain outside these three Executive screens; no misleading placeholder routes are planned for them.

Every core control requires real native activation to its documented local destination as its page is delivered. The following static limits must not be disguised as working data processing:

| Planned interaction | Native/static boundary |
| --- | --- |
| Save Draft / Publish | Save opens a predefined draft example; Publish uses a native validated form to open the predefined received-application screen. Arbitrary edits are not stored. |
| Required fields and date errors | The browser checks required/type/range constraints. Date-order feedback is a labelled sample; there is no arbitrary cross-field date-order engine. |
| Preview / CV / details / Back to list | Opens local content. A same-document return preserves current native selections; preview is not a live mirror of arbitrary campaign edits. |
| Search/filter/sort/pagination | Activates predefined result/order/record-group examples, not arbitrary-query computation or fetched pages. |
| Shortlist / Reject / notes | Per-application hypothetical outcomes are inspectable. Baseline totals and the scheduling handoff remain unchanged; notes are not persisted. |
| Generate / Edit / Resolve / Assign / Save Changes | Opens settings/assignment inputs and predefined draft/correction sections; no arbitrary-input scheduling algorithm or persistent save is claimed. |
| Confirm | The default draft is blocked. A separate valid sample has a summary and a native path to a read-only Confirmed example; no real transaction, final result or notification occurs. |
| Exports | Local fixed CSVs must match their named baseline state; they are not generated from arbitrary current input. |

Marking a core feature "not wired" is not a substitute for its native destination and visible sample outcome. An enabled button that does nothing fails the accepted plan. These limits describe the chosen static approach, not a lecturer decision approving every possible inactive control.

## 6. CSS

Framework: **plain local CSS**, shared in `styles.css`. No CSS framework, external font, import, script or build tool is used.

| Token scale | Values |
| --- | --- |
| Spacing | 4, 8, 12, 16, 24, 32, 48, 64px via `--space-*` custom properties (rem units at the default root size) |
| Typography | System sans-serif with Vietnamese support; body 1rem / 1.5 line-height; larger section/page headings |
| Controls | 2.75rem minimum standalone action height (44px at the default 16px root size), visible focus, wrapping labels |
| Breakpoints | Base single column; 48rem (normally 768px) for field/statistic groups; 70rem (normally 1120px) for side navigation and wider content/review grids |
| Acceptance widths | 360, 768 and 1280 CSS pixels, independently measured rather than assumed from breakpoint values |
| Layout | Flexible grid tracks and shrinkable children; a maximum container width rather than a fixed page width; no overflow masking |

The stylesheet provides shell/navigation, cards, fields, action links/buttons, status badges, notices, statistics, records, details/disclosures and sample-state emphasis. It does not inject content, create sample data or hide whole workflow states pending JavaScript.

Foundation color calculation: 19 opaque text/button token pairs passed 4.5:1, with a minimum of 5.09:1. [The foundation report](checks/foundation-styles.txt) retains the earlier stylesheet snapshot's hash. Campaign additions reuse the same palette. Seven computed foreground/background pairs inspected in the loaded campaign page also passed, with a minimum of 5.94:1; see [campaign evidence](checks/index-checks.md) and [raw browser observations](checks/index-browser.json).

### Verification and remaining evidence

- Completed before CSS/page authoring: [documentation checkpoint](checks/foundation-checkpoint.md), including actual prompt history, accepted rules, honest AI log and all 22 planned control checks.
- Completed for CSS: source-policy review and color-token calculations. No external imports, !important, overflow masking or fixed page dimensions were found. Balanced blocks is not a CSS parser result.
- Campaign preview checked: exact 360/768/1280 CSS widths, no protruding elements or undersized standalone targets, 16px body text, native campaign actions, keyboard skip navigation, associated labels and the browser accessibility tree. Three script-disabled full-page campaign captures are available.
- [W3C file-upload validation for index.html](checks/validator-index.txt): no errors or warnings. This is a genuine checker response, not a local source-check substitute.
- Review checked: exact three-width layout with details open, no short visible targets or protruding elements, nine labelled controls, keyboard skip/CV operation and the browser accessibility tree. All six details, 12 decision previews, sample list controls and the byte-matching native CSV download were exercised. See [review results](checks/review-checks.md).
- [W3C file-upload validation for review.html](checks/validator-review.txt): no errors or warnings; three full-page review captures are present. Eight computed review color pairs passed 4.5:1.
- Final localhost integrated nine-case matrix, keyboard flow, feature/data reconciliation and evidence correspondence passed; see [final results](checks/final-checks.md). Outstanding: direct-file opening and its required nine-case pass. Task 2.3 remains open specifically for the unverified direct-file condition.
- Source-PDF renders `checks/brief-page-*.png` are working reference material; they are excluded from the submission ZIP and never counted as prototype or validator evidence.
- Preserve the initial rules commit; make real descriptive page commits and a responsive-pass commit as those stages finish. The rubric does not require a commit from every member.
- [English self-assessment draft](SELF_ASSESSMENT_REPORT.md) records the user-confirmed 91/100, with evidence and explicit unfinished work. The repository ZIP (including hidden .git, excluding node_modules) has been assembled with the supplied roster and confirmed total; package entry/extraction checks passed, while direct-file browser inspection remains unverified. Classroom submission is left to the user.

Scheduling evidence: [22-case test design](checks/schedule-test-plan.md), [execution results](checks/schedule-checks.md), [raw actions](checks/schedule-actions.json) and [actual W3C file-upload result](checks/validator-schedule.txt). Draft contains four Shortlisted applications with 1 Proposed, 2 Conflict and 1 Unassigned. Corrected/ready examples complete A05 review as Rejected, extend the window to 10:40, move A02 and assign A04; Confirmed shows the same four assignments with editing/regeneration disabled. Separate interviewer and room checks do not change baseline counts.

Final audit: all nine localhost combinations passed with JavaScript disabled; nine screenshots were refreshed for the current unchanged sources. All existing W3C uploads match the current HTML hashes. See [evidence manifest](checks/final-evidence-manifest.json), [feature/control audit](checks/final-feature-audit.md) and [outstanding direct-file checklist](checks/direct-file-checklist.md). Direct-file tasks 2.3 and 5.1 remain unchecked. Earlier screenshot dimensions in page-stage reports describe the historical captures; the final manifest identifies the current files.

Assessment/package preparation: [self-assessment draft](SELF_ASSESSMENT_REPORT.md). The required seven rows sum to the user-confirmed 91/100. The roster and both course templates have been supplied. Manual direct-file observations remain outstanding. The approved ZIP was assembled locally and checked for hidden Git metadata, required entries, byte identity and extracted targets; no Classroom submission has occurred.

Repository readiness: [stage-6 audit](checks/submission-audit.md) verifies required documents/evidence, roster/template fields and authentic Git history. [Package inventory](checks/submission-inventory.json) is a preparation snapshot including hidden .git, not a final ZIP or extraction result. The approved name is 24127099-24127510_91.zip following the user score confirmation.

Local delivery: 24127099-24127510_91.zip is produced outside the repository in D:/PA2-delivery. It contains one PA2/ folder with .git and excludes node_modules and development caches. See [package checks](checks/package-checks.md). The companion 24127099-24127510_91-verification.json beside the ZIP records the final checksum and extracted Git HEAD; the in-repository initial assembly receipt is an earlier snapshot. Direct-file browser opening remains outstanding; tasks 2.3, 5.1 and the opening part of 6.4 are not passed.

Package selection correction: the submission ZIP includes root pages/CSS/.gitignore/rules/four English deliverable documents, assets/, nine screenshots, actual checks, full hidden .git and the tracked active OpenSpec plan referenced by this guide. It excludes source PDFs, course-template originals, Claude_slide.txt, .agents/, unused/untracked OpenSpec samples, source-PDF reference renders and development caches. Working-folder originals and Git history remain intact.
