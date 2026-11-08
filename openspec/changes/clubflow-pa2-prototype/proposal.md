# Proposal

## Why

PA2 requires a browser-checkable ClubFlow prototype that demonstrates an Executive coordinating a recruitment campaign, reviewing applications, and preparing interview schedules. The repository currently has the assignment references and preliminary rules, but no interface pages or main specifications; this change establishes a bounded, rubric-traceable implementation plan before coding.

## What Changes

- Add three connected static pages, beginning with `index.html`, followed by `review.html` and `schedule.html`, using shared local plain CSS and realistic fictional data.
- Cover campaign details, departments/positions/quotas, draft/preview/publish affordances; application statistics, review details, CVs, internal notes and screening outcomes; and schedule settings, assignments, conflicts, exports and confirmation states.
- Make each page independently readable with JavaScript disabled and directly from the folder. Main-flow navigation uses actual relative file links or native form submission.
- Specify each control's no-JavaScript activation, local destination, visible result and acceptance check. Draft, screening and scheduling outcomes remain labelled static examples; controls must reach those examples rather than being inert decorations. This milestone does not claim persistent saves, live filtering, automatic scheduling or real notifications.
- Preserve one campaign timeline, application-specific decisions, shortlist eligibility, genuine conflict examples, matching counts and a readable list/details arrangement at every required width. Cover applicant, interviewer and room overlap separately in acceptance scenarios without changing the baseline draft counts.
- Provide semantic accessible HTML and a shared design system, verified at 360, 768 and 1280 CSS pixels with nine full-page captures and W3C results for every page.
- Maintain the English submission documents, truthful AI records, meaningful commits and a repository ZIP that includes `.git` and evidence. Reconcile the actual prompts, current project rules and planning/revision log before authoring the first interface page; do not defer the historical record to final packaging.
- Implement later in reviewed stages: foundation, one page at a time, responsive/accessibility checks, then submission preparation. Creating this proposal does not authorize implementation.

Out of scope: React, backend/database/authentication services, applicant submission and results screens, interviewer assessment screens, production state persistence, university verification, multi-club support, external publication and submitting to Classroom. Static examples must not silently replace the required controls with an unrelated explanation-only page.

## Capabilities

### New Capabilities

- `campaign-setup`: The Executive's campaign information, recruitment positions, preview and publication presentation.
- `application-review`: Application list/statistics and readable per-application CV screening details and decision presentation.
- `interview-scheduling`: Shortlist-only schedule preparation, assignment/conflict presentation, export and confirmation constraints.
- `responsive-prototype`: Shared no-JavaScript navigation, semantic controls, responsive layout and consistent accessible styling.
- `submission-evidence`: Reproducible checks, English documentation, authentic history, self-assessment and submission packaging.

### Modified Capabilities

None. The main specification inventory is empty.

## Impact

- Future interface files: three root HTML pages, one shared stylesheet and local sample attachments/exports where needed; no runtime dependencies or build step.
- Future documentation updates: reconcile the preliminary `AGENTS.md` and `brief.md` with actual decisions and prompts; add `PROTOTYPE.md`, `AI-LOG.md` and `SELF_ASSESSMENT_REPORT.md` without rewriting history.
- Future evidence: `screenshots/`, `checks/` and a locally prepared ZIP. Existing `checks/brief-page-*.png` files are reference renders, not completion evidence.
- This change's present edits are restricted to OpenSpec planning artifacts. Team names/IDs and the course self-assessment template remain inputs for final packaging, not reasons to invent data or delay the planning work.
