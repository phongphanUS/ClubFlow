# Recruitment workflow

## Purpose

Let a club run one recruitment campaign from publication through applicant decisions, confirmed interviews, interviewer assessments and published outcomes.

## ADDED Requirements

### Requirement: Public campaign access (C1)
Visitors SHALL see a published campaign's description, dates, instructions, departments, positions, quotas and requirements.

#### Scenario: A visitor chooses a position
- **WHEN** a visitor opens the published campaign and chooses Apply
- **THEN** the browser takes them to sign-in and keeps the requested application destination
- **AND** public data contains only information intended for applicants

#### Scenario: The campaign is still a draft
- **WHEN** a visitor opens the public page before publication
- **THEN** the page explains that no campaign is currently published

### Requirement: Sign-in and sign-out (C2)
The app SHALL authenticate each demo account, open its role home, restrict access by role, and clear access on sign-out.

#### Scenario: A visitor arrives through a protected link
- **WHEN** the visitor signs in from a protected link with the role that is allowed to open it
- **THEN** the app returns them to that link
- **AND** an account with another role sees an access refusal
- **AND** sign-out prevents reusing the protected page through Back or reload

### Requirement: Campaign draft and publication (C3)
An Executive SHALL be able to create, edit, preview, save and publish the campaign, including editable department and position rows.

#### Scenario: Save and preview a campaign
- **WHEN** the Executive adds or removes rows and enters dates, instructions, descriptions, quotas and requirements
- **THEN** preview shows the applicant-facing view and saving keeps the draft for a later visit

#### Scenario: Publish incomplete or invalid fields
- **WHEN** a required field is missing, a quota is invalid, or the dates are inconsistent
- **THEN** publication is refused, each relevant field is identified, and entered content stays available
- **AND** correcting the form allows publication and makes the campaign visible in C1

### Requirement: Interview setup (C4)
An Executive SHALL configure interviewer eligibility by position, available slots, rooms from the existing list, and one campaign duration of 15, 20 or 30 minutes.

#### Scenario: Save settings for more than one position
- **WHEN** the Executive gives one interviewer several positions, chooses slots and rooms, and saves
- **THEN** the resulting setup is visible on reload and is used for later application and scheduling choices

### Requirement: Applicant submission (C5)
An Applicant SHALL be able to apply with student details, a PDF CV of at most 5 MB, motivation of at most 300 words and availability selected from offered club slots.

#### Scenario: An applicant applies for two different positions
- **WHEN** Student A applies for Content and Communications in the same campaign
- **THEN** the API creates separate application records
- **AND** submitting again for an existing position returns 409 with the existing application ID and opens that record

#### Scenario: The application cannot be accepted
- **WHEN** the file, statement or slot selection is invalid, or the campaign has closed
- **THEN** the form shows the relevant error, keeps what the applicant entered, and creates no record

### Requirement: Applicant status and privacy (C6)
An Applicant SHALL see only their own applications, showing screening status, confirmed interview time and room, and published result at the appropriate stage.

#### Scenario: Student A opens My Applications
- **WHEN** Student A has two applications in different states
- **THEN** each position has its own row and detail
- **AND** the app hides internal notes, proposed interviews and unpublished final results
- **AND** opening another applicant's record is refused

### Requirement: Executive application review (C7)
An Executive SHALL be able to inspect and act on each application with searchable, filterable, sortable and paginated results, calculated statistics and CSV export.

#### Scenario: A shortlist decision affects one application
- **WHEN** the Executive opens A01 from a filtered list, views its CV and statement, adds a note and uses Shortlist Candidate or Reject
- **THEN** only A01 changes, A02 stays independent and the filter state survives closing the details
- **AND** the list and details remain readable
- **AND** Continue to Interview Scheduling is available once at least one application is shortlisted

#### Scenario: Export the filtered applications
- **WHEN** the Executive exports applications matching the current filters
- **THEN** the CSV includes all matching rows across pages with their actual statuses
- **AND** internal screening notes are excluded

### Requirement: Generate and edit a schedule draft (C8)
An Executive SHALL be able to generate, edit, save and export a draft schedule using the selected date, time window and campaign slot duration.

#### Scenario: The draft includes only eligible applications
- **WHEN** the Executive generates a draft
- **THEN** only shortlisted applications appear and valid proposed assignments use eligible interviewers, available people and rooms, and the campaign duration
- **AND** an unassignable application remains Unassigned with its reason
- **AND** displayed totals reconcile with the rows in the API response

#### Scenario: An edit creates or resolves a real conflict
- **WHEN** a manual edit makes two interviews overlap for the same applicant, interviewer or room
- **THEN** the affected rows are marked Conflict and identify the overlap
- **AND** moving an interview to a valid adjacent slot clears that conflict
- **AND** Edit, Resolve, Assign Slot, Save Changes and export reflect the current draft

### Requirement: Confirm and lock the schedule (C9)
An Executive SHALL be able to confirm the schedule only after applications close, all screening is complete and every shortlist has a valid assignment without conflicts.

#### Scenario: Confirmation is blocked
- **WHEN** the Executive opens the summary or tries to confirm before all prerequisites hold
- **THEN** the app and API identify the unmet requirements and affected applications
- **AND** the existing draft remains editable

#### Scenario: A valid schedule is confirmed
- **WHEN** applications are closed, all screening is complete and all shortlisted assignments are valid
- **THEN** the schedule becomes Confirmed and relevant campaign, screening and scheduling writes are locked
- **AND** Applicants and Interviewers see only their own appropriate confirmed details
- **AND** final recruitment results remain a separate workflow

### Requirement: Assigned interviews and assessments (C10)
Interviewers SHALL be able to see their assigned confirmed interviews and those CVs, and submit one assessment per assigned interview.

#### Scenario: A confirmed interviewer submits an assessment
- **WHEN** the assigned Interviewer opens the interview and submits a valid assessment
- **THEN** the submitted assessment is attached to that interview
- **AND** a second submission or an attempt on another Interviewer's assignment is refused

### Requirement: Publish results and notify the applicant (C11)
An Executive SHALL be able to record and publish Pass or Fail per application. Publication SHALL expose that result only to its owner and generate an in-app notification.

#### Scenario: Publish one application's result
- **WHEN** the Executive records a result for A01 and publishes it
- **THEN** Student A sees the published result and one notification for A01
- **AND** A02 is neither changed nor disclosed early
- **AND** repeating the publish action does not create another notification
