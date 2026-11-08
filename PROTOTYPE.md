# ClubFlow PA2 - Prototype guide

Status: foundation stage only. The shared stylesheet and project records are prepared; index.html, review.html and schedule.html have not been authored. The screen table and interaction descriptions below describe the accepted plan, not completed browser functionality. This guide will be updated as each page is built and checked.

## 1. Team

Pending input: the full name and student ID of every team member. Do not infer a member's identity or roster from the configured Git alias/email. The team remains responsible for checking these details before submission.

The course self-assessment template has not been supplied. Final self-assessment and ZIP naming also require the team's reviewed score. No score or archive filename has been invented.

## 2. How to open it

After the page stages are complete, open `index.html` directly from the repository folder in a browser. You can also open `review.html` and `schedule.html` directly; neither screen will depend on a previous visit.

- No installation, build step, web server or network connection is planned.
- The shared CSS, sample exports and any attachments will be local; typography uses a system font stack.
- The static prototype is marked with JavaScript disabled. All main content and native interactions must remain available in that mode.
- At this foundation checkpoint the HTML files do not exist yet, so those opening instructions cannot be exercised. Do not report them as tested.

The interface represents one Executive's campaign at successive phases. Received applications are fictional submissions from the campaign's application period; moving to review does not create or approve them.

## 3. Screens

All three rows are planned and not implemented yet. The final filenames remain at the repository root.

| File | ClubFlow source screen | What the Executive will do or inspect | Planned main-flow destinations |
| --- | --- | --- | --- |
| `index.html` | Create Recruitment Campaign | Campaign details, application dates/instructions, departments, positions, quotas, requirements, preview and draft/publication examples | Publish / Applications -> `review.html#applications-list`; local preview/draft/error links remain on index.html |
| `review.html` | Application Review | Six application records, statistics, sample filters/sort/record-group navigation, application details, fictional CVs, statements, internal notes and screening examples | Campaign -> `index.html#campaign-form`; Continue -> `schedule.html#draft-schedule`; details/outcome links remain on review.html |
| `schedule.html` | Interview Scheduling | Shortlist-only draft, resources/availability, genuine conflicts, unassigned reason, adjustment examples, timetable export, blocked approval and valid confirmed example | Applications -> `review.html#applications-list`; edit/resolve/assign/confirmation examples remain on schedule.html |

The complete control activation/target/result/check matrix is in [the design](openspec/changes/clubflow-pa2-prototype/design.md). [The interaction checklist](checks/interaction-checklist.md) tracks future no-JavaScript checks; every browser outcome currently reads NOT RUN.

Planned baseline fixture: campaign CF-2026; applications 20 October-5 November 2026; review reference date 8 November; interviews 10 November. Six applications represent five students, with four Shortlisted, one Pending and one Rejected. A01/A02 belong to the same student in different positions. Scheduling uses only A01-A04, with one Proposed, two Conflict and one Unassigned row. Corrected/confirmed examples and interviewer/room conflict-check examples are explicitly separate states, not additional rows counted in the baseline.

## 4. Design choices

- Use original light-neutral surfaces, dark ink and restrained teal actions, with textual status badges and a clear main task on each screen. The brief's screenshots guide feature coverage, not the exact visual arrangement.
- Keep all navigation visible and wrapping on a phone rather than depend on a JavaScript hamburger menu. Expand to a side navigation when enough space is available.
- Stack review list/details at smaller widths; allow side-by-side columns only at the larger breakpoint. Avoid an overlay drawer that obscures the list.
- Include a long Vietnamese name and position title in the later pages to check wrapping with realistic content. Display names are still to be authored, not student personal data.
- Distinguish baseline, hypothetical screening, corrected and Confirmed states. Keep counts, IDs and exports tied to the state they label.
- Use native local links, forms and disclosures for observable interactions with scripts disabled. All sample outputs remain clearly labelled; the prototype does not pretend to publish, save or notify in a real system.

These layout choices are not yet visually checked because there is no rendered page at this stage.

## 5. Not wired yet

There are currently no implemented interface controls. Future production authentication, account settings, logout, applicant submission/results and interviewer assessments are outside these three Executive screens; no misleading placeholder routes are planned for them.

The planned core controls still require real native activation to their documented local destinations. The following static limits must not be disguised as working data processing:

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

Source-level color calculation: 19 opaque text/button token pairs passed 4.5:1; the lowest was 5.09:1. Primary white-on-teal is 7.18:1, body ink-on-white 13.52:1 and muted text-on-white 6.40:1. See [the actual foundation style report](checks/foundation-styles.txt) for colors, method and source hash. These are token calculations, not DevTools measurements from a delivered page.

### Verification and remaining evidence

- Completed before CSS/page authoring: [documentation checkpoint](checks/foundation-checkpoint.md), including actual prompt history, accepted rules, honest AI log and all 22 planned control checks.
- Completed for CSS: source-policy review and color-token calculations. No external imports, !important, overflow masking or fixed page dimensions were found. Balanced blocks is not a CSS parser result.
- Pending: rendered-page layout/overflow at all three widths; native action and link checks; 44px actual target measurements; keyboard/Accessibility inspection; computed browser text/contrast; nine final full-page screenshots; and three genuine W3C file-upload results.
- Source-PDF renders `checks/brief-page-*.png` are reference material, not screenshots of the prototype or validator evidence.
- Preserve the initial rules commit; make real descriptive page commits and a responsive-pass commit as those stages finish. The rubric does not require a commit from every member.
- Final English SELF_ASSESSMENT_REPORT.md and the repository ZIP (including hidden .git, excluding node_modules) are future stage-6 outputs. Classroom submission is left to the user.
