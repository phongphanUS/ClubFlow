# ClubFlow PA2 - Prototype guide

Status: campaign setup is implemented; review and scheduling are still planned. index.html has passed script-disabled localhost checks at 360/768/1280 and actual W3C file-upload validation with no errors or warnings. Direct-file browser verification is outstanding because the assistant's browser tool blocks file:// URLs. See checks/index-checks.md; do not equate preview checks with a passed direct-file check.

## 1. Team

Pending input: the full name and student ID of every team member. Do not infer a member's identity or roster from the configured Git alias/email. The team remains responsible for checking these details before submission.

The course self-assessment template has not been supplied. Final self-assessment and ZIP naming also require the team's reviewed score. No score or archive filename has been invented.

## 2. How to open it

After the page stages are complete, open `index.html` directly from the repository folder in a browser. You can also open `review.html` and `schedule.html` directly; neither screen will depend on a previous visit.

- No installation, build step, web server or network connection is planned.
- The shared CSS, sample exports and any attachments will be local; typography uses a system font stack.
- The static prototype is marked with JavaScript disabled. All main content and native interactions must remain available in that mode.
- index.html now exists. Directly opening it from the folder still needs verification outside the assistant's HTTP/HTTPS-only browser tool. review.html and schedule.html do not exist yet, so their opening instructions and cross-page links remain pending.
- The development preview at http://127.0.0.1:8765/index.html was used for current browser checks. The final static submission does not require this server.

The interface represents one Executive's campaign at successive phases. Received applications are fictional submissions from the campaign's application period; moving to review does not create or approve them.

## 3. Screens

The campaign row is implemented; review and scheduling are planned and not yet authored. The final filenames remain at the repository root. Successful campaign-to-review navigation awaits the next page.

| File | ClubFlow source screen | What the Executive will do or inspect | Planned main-flow destinations |
| --- | --- | --- | --- |
| `index.html` (implemented) | Create Recruitment Campaign | Campaign details, application dates/instructions, three positions, quotas, requirements, preview and draft/publication examples | Publish / Applications target `review.html#applications-list` (file pending); preview/draft/error links work on index.html in the tested HTTP preview |
| `review.html` | Application Review | Six application records, statistics, sample filters/sort/record-group navigation, application details, fictional CVs, statements, internal notes and screening examples | Campaign -> `index.html#campaign-form`; Continue -> `schedule.html#draft-schedule`; details/outcome links remain on review.html |
| `schedule.html` | Interview Scheduling | Shortlist-only draft, resources/availability, genuine conflicts, unassigned reason, adjustment examples, timetable export, blocked approval and valid confirmed example | Applications -> `review.html#applications-list`; edit/resolve/assign/confirmation examples remain on schedule.html |

The complete control activation/target/result/check matrix is in [the design](openspec/changes/clubflow-pa2-prototype/design.md). [The interaction checklist](checks/interaction-checklist.md) distinguishes the campaign controls checked on HTTP preview from pending file/cross-page/other-screen checks.

Planned baseline fixture: campaign CF-2026; applications 20 October-5 November 2026; review reference date 8 November; interviews 10 November. Six applications represent five students, with four Shortlisted, one Pending and one Rejected. A01/A02 belong to the same student in different positions. Scheduling uses only A01-A04, with one Proposed, two Conflict and one Unassigned row. Corrected/confirmed examples and interviewer/room conflict-check examples are explicitly separate states, not additional rows counted in the baseline.

## 4. Design choices

- Use original light-neutral surfaces, dark ink and restrained teal actions, with textual status badges and a clear main task on each screen. The brief's screenshots guide feature coverage, not the exact visual arrangement.
- Keep all navigation visible and wrapping on a phone rather than depend on a JavaScript hamburger menu. Expand to a side navigation when enough space is available.
- Stack review list/details at smaller widths; allow side-by-side columns only at the larger breakpoint. Avoid an overlay drawer that obscures the list.
- Include a long Vietnamese name and position title in the later pages to check wrapping with realistic content. Display names are still to be authored, not student personal data.
- Distinguish baseline, hypothetical screening, corrected and Confirmed states. Keep counts, IDs and exports tied to the state they label.
- Use native local links, forms and disclosures for observable interactions with scripts disabled. All sample outputs remain clearly labelled; the prototype does not pretend to publish, save or notify in a real system.

The campaign layout has been inspected on the local preview at all three widths without horizontal overflow. Its three full-page screenshots are in screenshots/. Review and scheduling layouts are not implemented or checked yet.

## 5. Not wired yet

Campaign preview, native required-field validation, draft demonstration, date-error example and return links are implemented and checked on the local preview. Publish/Applications have their correct relative targets, but review.html is not authored yet; scheduling navigation similarly awaits schedule.html. Future production authentication, account settings, logout, applicant submission/results and interviewer assessments remain outside these three Executive screens; no misleading placeholder routes are planned for them.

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
- Outstanding: direct-file opening, cross-page navigation after the remaining files exist, review/scheduling checks and evidence, and the final integrated nine-case pass. Task 2.3 remains open specifically for the unverified direct-file condition.
- Source-PDF renders `checks/brief-page-*.png` are reference material, not screenshots of the prototype or validator evidence.
- Preserve the initial rules commit; make real descriptive page commits and a responsive-pass commit as those stages finish. The rubric does not require a commit from every member.
- Final English SELF_ASSESSMENT_REPORT.md and the repository ZIP (including hidden .git, excluding node_modules) are future stage-6 outputs. Classroom submission is left to the user.
