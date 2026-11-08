# Submission Evidence Spec Delta

## Purpose

Provide a truthful, reproducible record of how the ClubFlow prototype was requested, built, checked and packaged against the PA2 assessment criteria.

## ADDED Requirements

### Requirement: English prototype guide
The repository SHALL include an English PROTOTYPE.md with team names/IDs, opening/network instructions, a per-screen feature/link mapping, design choices, controls not wired yet, and CSS framework-or-plain-CSS, spacing and breakpoint documentation. Missing personal details SHALL remain explicitly unresolved until supplied.

#### Scenario: Open the project using its guide
- **WHEN** a reviewer follows PROTOTYPE.md
- **THEN** they can open index.html directly and identify each screen's purpose and link destinations
- **AND** the document distinguishes native working interactions from static examples and future functionality

### Requirement: Original prompts and project rules
The repository SHALL retain an English brief.md containing actual prompts in order and a root assistant rules file recording the chosen stack and prohibitions. Assistant recommendations and later decisions SHALL be distinguished from user-authored prompts, without retroactively upgrading the initial brief.

#### Scenario: Audit the planning history
- **WHEN** a reviewer compares brief.md with the conversation and repository rules
- **THEN** the original request, the student's stop/step-by-step correction and the subsequent stack/OpenSpec decisions are accurately attributed
- **AND** the premature assumptions are corrected prospectively rather than erased or described as original user instructions

#### Scenario: Documentation checkpoint precedes the first page
- **WHEN** the foundation is prepared for interface authoring
- **THEN** the rules describe the accepted stack, interaction contract and step-by-step process, and brief.md includes the actual later decisions and revision requests
- **AND** a statement authored by the assistant is not relabelled as a user prompt or counted as proof that the user supplied the original constraints
- **AND** unresolved records are completed before the first HTML page is authored

### Requirement: Task-specific honest AI log
The English AI-LOG.md SHALL contain entries per page or assigned task, naming tool, request, changes, rejected work and checks. Claims about failures and corrections SHALL cite actual observations; no failure, student test, assistant output or verification result SHALL be fabricated.

#### Scenario: Record a discovered defect
- **WHEN** an actual viewport, validation or accessibility check finds a defect
- **THEN** the log records the failing check, affected page, correction and related evidence or commit

#### Scenario: Checks find no defect
- **WHEN** a task's checks pass without a discovered defect
- **THEN** the log names the checks performed and honestly states that no defect was found
- **AND** it does not invent a failure to satisfy a scoring example

#### Scenario: Record work already performed during planning
- **WHEN** the foundation log is initialized before page authoring
- **THEN** it records exploration, proposal creation, rubric review and the approved revision as distinct tasks with actual requests, tool, Changed, Rejected and checks
- **AND** it identifies the user's stop/step-by-step correction without inventing a browser defect
- **AND** OpenSpec validation is described as a planning check, never as W3C validation or a student-performed browser test

### Requirement: Nine final screenshots
The submission SHALL include full-page screenshots for every page at 360, 768 and 1280 CSS pixels, captured with JavaScript disabled after the final relevant edits. Names SHALL follow `<page>-<width>.png` in screenshots/, using index, review and schedule.

#### Scenario: Audit screenshot coverage
- **WHEN** a reviewer inspects screenshots/
- **THEN** exactly the required nine named captures are identifiable and match the delivered pages
- **AND** source-PDF reference renders are not presented as prototype screenshots

### Requirement: W3C and browser-check evidence
The submission SHALL preserve actual W3C file-upload results for all three pages as checks/validator-<page>.png or .txt. It SHALL record nine-width overflow checks, phone target sizes, contrast and accessibility inspection. A tool limitation SHALL be reported as incomplete verification rather than a pass.

#### Scenario: Audit validation results
- **WHEN** a reviewer opens each validator result
- **THEN** it identifies the tested final file and shows the actual W3C response with zero errors
- **AND** the response is not a fabricated success message or a check of a different document

### Requirement: Meaningful authentic commit history
The repository SHALL retain its initial rules commit, add at least one descriptive commit per page, and add a responsive-pass commit reflecting actual work. Commits SHALL use the real configured contributor identity and MUST NOT fabricate participation, backdate work or rewrite the premature setup history.

#### Scenario: Inspect the Git log
- **WHEN** a reviewer compares the log with page changes and AI-LOG.md
- **THEN** setup, individual page work and the responsive pass are identifiable
- **AND** the record does not require or invent a commit from every team member

### Requirement: Evidence-backed self-assessment
The English SELF_ASSESSMENT_REPORT.md SHALL contain one row per rubric criterion, claimed marks within each maximum, evidence references, total and a short account of unfinished work. Claims SHALL reflect completed checks, and the team SHALL review the score before final packaging.

#### Scenario: Reconcile marks with evidence
- **WHEN** the team prepares its final self-assessment
- **THEN** the seven maxima are 20, 25, 20, 10, 10, 10 and 5, and the total equals the row sum
- **AND** missing evidence and incomplete checks are disclosed instead of being scored as completed

### Requirement: Repository-preserving submission archive
The final ZIP SHALL contain the repository folder including hidden .git, the three pages, local assets, rules, documentation, screenshots and checks, excluding node_modules. Its name SHALL use the supplied student IDs in ascending order and the reviewed self-assessment total. External submission SHALL remain the student's action.

#### Scenario: Verify the prepared archive
- **WHEN** team details, assessment and final files are complete
- **THEN** an archive-content check verifies .git, the required files and working relative paths inside one enclosing project folder
- **AND** the filename matches the supplied IDs and assessment total without guessed identity information
