# Recruitment web delivery

## Purpose

Make the recruitment flow navigable, accessible, testable from the submitted offline build and traceable to the team's real development record.

## ADDED Requirements

### Requirement: Direct and protected navigation
The browser app SHALL support direct opening, reload, Back, unknown routes, and role-based access for all documented screens.

#### Scenario: The grader signs in and opens a route directly
- **WHEN** the grader submits the sign-in form with one email or text field, one password field and a submit control, then directly opens or reloads a documented route
- **THEN** a valid user can reach the intended screen without visiting another page first
- **AND** an invalid session returns to sign-in and a wrong role is refused
- **AND** a route awaiting an earlier step explains the prerequisite and an unknown route shows a not-found page

### Requirement: API-driven data states
Every data screen SHALL show loading, retryable error, empty and successful states derived from the API. Mutations SHALL update the displayed state without reloading the page.

#### Scenario: The checker switches mock modes
- **WHEN** a data route is opened in slow, error or empty mode
- **THEN** the screen shows loading, error with Retry, or an explicit empty state with zero list counts, respectively
- **AND** after the mock returns to normal mode, Retry recovers without a full-page reload or another sign-in

#### Scenario: Request volume is inspected
- **WHEN** the user waits, searches or performs an update
- **THEN** the mock log shows one intended request per load and no uncontrolled repeated requests
- **AND** a server-backed search debounces or cancels requests instead of sending an uncontrolled request per key
- **AND** data and status counts match the API response

### Requirement: Complete form feedback
Forms SHALL have visible associated labels, validate input, show field-specific API errors, retain values after refusal and prevent a second submission while a request is pending.

#### Scenario: An invalid form is submitted
- **WHEN** a user submits invalid input, including a nested position row or a disallowed CV or statement
- **THEN** relevant local and server messages appear next to the corresponding inputs and are associated with them for keyboard and assistive use
- **AND** invalid local input sends no request and entered data stays in the form
- **AND** a pending valid request cannot be submitted again

### Requirement: Responsive accessible rendered pages
Every route SHALL be usable at 360, 768 and 1280 CSS pixels with semantic navigation, visible focus, landmarks, one h1 and sequential headings.

#### Scenario: The grader checks the rendered result
- **WHEN** each documented route is checked at all three required viewport sizes
- **THEN** there is no page-level horizontal scroll or clipped essential content
- **AND** standalone links and buttons measure at least 44 px high at 360 px
- **AND** keyboard focus stays visible, and a wide table scrolls in a labelled local wrapper
- **AND** the captured, rendered HTML of the main screens passes W3C validation with zero errors

#### Scenario: The grader follows the sample data across screens
- **WHEN** the reviewer checks the Fix these list
- **THEN** all screens share one consistent timeline, titles describe their own screens, and review details do not cover the list
- **AND** counts match API data, conflicts are genuine, fictional applicant and interviewer identities are distinct, and the UI avoids verification claims and template footers

### Requirement: Offline grading and reproducible evidence
The submitted build SHALL run locally against the mock without external network access, and the team SHALL document how to reproduce the acceptance checks.

#### Scenario: A reviewer opens a fresh submission
- **WHEN** the reviewer runs the mock and serves the supplied client build
- **THEN** C1–C11 are reachable using the app's links and controls
- **AND** the documentation lists the true team roster, setup, demo accounts, routes with API dependencies, product-owner sources relied on, libraries and incomplete work
- **AND** the ZIP includes the enclosing repository folder, hidden Git history, contract, mock, built client and required English documents, while excluding installed dependencies

### Requirement: Traceable project work
The team SHALL keep the actual brief, assistant rules, task-level AI log and Git history accurate enough to trace the delivered behavior and evaluate each rubric criterion.

#### Scenario: A reviewer follows the evidence
- **WHEN** the reviewer opens the PA3 brief, AI log and self-assessment
- **THEN** actual prompts are in order, the rules match the active stack, and each task records its tool, request, changes, rejected items and actual checks
- **AND** observed mistakes and fixes link to the check and commits that demonstrate them
- **AND** the nine self-assessment rows cite real evidence and the score matches the ZIP name

#### Scenario: The reviewer inspects the order of work
- **WHEN** the reviewer reads the Git commits for a browser endpoint
- **THEN** the contract predates the mock and the mock predates its frontend callers
- **AND** work uses authentic contributor identities and has a meaningful commit per step or coherent group
