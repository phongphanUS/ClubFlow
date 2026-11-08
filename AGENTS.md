# ClubFlow PA2 project rules

## Stack and scope
- Three static pages: index.html, review.html, schedule.html. Plain local CSS.
- Build the Executive's campaign setup -> application review -> interview scheduling flow.
- All sample content must exist in HTML and remain readable with JavaScript disabled.
- Optional vanilla JavaScript may enhance local prototype interactions; it must not create the initial content.
- No external runtime dependencies, CSS frameworks, CDN fonts, or additional JavaScript frameworks.

## Design and semantics
- Mobile first. Breakpoints: 48rem and 70rem. Verify at 360, 768, 1280 CSS pixels.
- Use the shared 4/8px spacing scale and CSS custom properties. Body text is at least 16px.
- Never use fixed page widths, overflow-x:hidden to conceal defects, !important, or placeholder-only labels.
- Use header/nav/main/footer, one h1 per page, sequential headings, visible associated labels, and visible keyboard focus.
- Use buttons for actions, anchors with relative file links for page navigation, and targets at least 44px tall.
- No fabricated verification claims, template legal footer, real applicant information, or remote uploads.

## Domain invariants
- One club and campaign; applications 20 Oct-5 Nov 2026, interviews 10 Nov 2026; demo review date 8 Nov 2026.
- Decisions belong to application IDs, not student names. Shortlisted is not accepted or confirmed.
- Only shortlisted applications enter scheduling. Keep applicant and interviewer identities separate.
- Recheck applicant, interviewer, room, position qualification, and availability after each schedule edit.
- Confirmation requires closed applications, all reviews complete, and valid assignments for every shortlist.
- Confirmed campaign, application decisions, and schedule are read-only. No final results are announced.

## Definition of done
- Check all three pages at all three widths with JavaScript disabled; save nine full-page screenshots.
- Measure scroll width and overflowing elements without masking overflow. Inspect semantics/accessibility and contrast.
- Validate every HTML file with the W3C Nu checker and save the actual responses in checks/.
- Keep English documentation and truthful evidence in PROTOTYPE.md, brief.md, AI-LOG.md, SELF_ASSESSMENT_REPORT.md.
- Never invent team details, user feedback, test results, commit authors, or marks. Do not submit externally.
