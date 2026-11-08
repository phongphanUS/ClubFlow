# Brief actually supplied to the assistant

## User request (verbatim, 8 November 2026)

> The Rubric for this PA and the Brief is already in the folder, Now we are doing the task that teacher gave us in the picture above

The user attached the Classroom assignment screenshot. The local references supplied were `PA2-rubric-responsive-prototype.pdf`, `ClubFlow-final-project-brief.pdf`, and `Claude_slide.txt`. The PDFs were read before implementation. The screenshot specifies the three-screen main flow, widths 360/768/1280, semantic valid HTML, static or React, evidence, English documentation, repository history, and a self-assessment.

## Clarification (verbatim)

> Rubric yêu cầu cả 2 thành viên phải commit à?

The assistant explained that the rubric requires meaningful history and truthful authorship, not a mandatory commit from every member.

## Assistant's implementation decisions, recorded before coding

These are assistant decisions based on the rubric, not additional prompts authored by the student:

- Static HTML and plain local CSS; no new runtime dependency, CDN, or JavaScript framework.
- Native HTML contains every initial record and state; optional vanilla JS enhances interactions.
- Mobile first with 48rem/70rem breakpoints, a shared 4/8px spacing scale, flexible layouts, and no fixed page widths.
- Header/nav/main/footer, one h1, sequential headings, visible labels, button actions, relative anchor navigation, 44px targets.
- Shared campaign timeline and independent application decisions; actual conflicting fixtures and arithmetic that agrees with rows.
- Completion checks: nine no-JS viewport captures, overflow and tap-target measurements, W3C Nu validation, DOM accessibility inspection, and measured contrast.
- The student must still review the implementation and evidence. Assistant checks must not be described as student checks.

The original user prompt did not explicitly specify all of these implementation constraints. This distinction is retained for honest rubric assessment.
