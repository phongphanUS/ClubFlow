# Application Review Spec Delta

## Purpose

Let the Executive inspect received applications and understand per-position screening decisions while retaining a readable application list and application details.

## ADDED Requirements

### Requirement: Campaign-specific application overview
The review page SHALL identify itself as Application Review, show the same campaign and closing date as setup, and present application and unique-applicant statistics that agree with its fictional records.

#### Scenario: Inspect the review overview
- **WHEN** a reviewer opens `review.html` directly with JavaScript disabled
- **THEN** its page title and main heading identify application review rather than draft campaign creation
- **AND** the displayed totals and status counts match the sample applications
- **AND** a student with two applications contributes two applications but one unique applicant

### Requirement: Inspectable application records
The list SHALL show application identity, applicant identity, position, submission time and screening status. It SHALL include search/filter, sort, pagination and CSV-export affordances; any static limits SHALL be explicit rather than claiming live results.

#### Scenario: Inspect the sample list
- **WHEN** a reviewer examines the application list
- **THEN** realistic records include Pending, Shortlisted and Rejected examples and a long Vietnamese name
- **AND** list controls have visible labels and any static result/export describes its sample scope
- **AND** the CSV-export link opens or downloads an existing local file matching its stated sample scope

#### Scenario: Activate the sample list controls
- **WHEN** a reviewer activates the sample filter, sort or record-group navigation with JavaScript disabled
- **THEN** each reaches its named visible result or record group rather than doing nothing
- **AND** the S01 filter example contains exactly A01 and A02, the sort example agrees with submission times, and the two record groups account for all six baseline applications
- **AND** the sample controls do not advertise arbitrary-query computation or overwrite the baseline totals

### Requirement: Readable application details and CV
The page SHALL expose applicant details, the specific position, a motivation statement, a local fictional CV and internal notes for a selected application. Details SHALL be associated with an application ID and remain accessible beside or in normal flow with the list, without an obscuring modal overlay.

#### Scenario: Inspect an application at each required width
- **WHEN** a reviewer opens an application's details at 360, 768 or 1280 CSS pixels
- **THEN** the list and details remain readable without content being covered or clipped
- **AND** Review and Close use native keyboard-operable navigation or disclosure behavior
- **AND** opening or closing details does not reset native filter selections on the current page

#### Scenario: Read a CV without the network
- **WHEN** a reviewer activates the sample CV control with JavaScript disabled and no network
- **THEN** a local attachment or labelled in-page CV preview opens
- **AND** it contains fictional information for that application without verification claims

### Requirement: Independent screening decisions
The page SHALL expose Shortlist Candidate and Reject controls and illustrate their application-specific outcomes. Internal notes SHALL be identified as Executive-only. Screening examples MUST NOT imply acceptance, confirmed interviews or shared decisions across a student's applications.

#### Scenario: One student applies to two positions
- **WHEN** a reviewer compares the two application examples for the same student
- **THEN** each has its own application ID, position, screening status and note
- **AND** the decision example for one application does not change or redefine the other

#### Scenario: Understand the static screening boundary
- **WHEN** a reviewer uses the screening controls or reads their outcome examples
- **THEN** the examples clearly distinguish Pending, Shortlisted and Rejected
- **AND** they do not claim that a decision or note was persisted

#### Scenario: Activate an application-specific decision preview
- **WHEN** a reviewer activates Shortlist Candidate or Reject for a sample application with JavaScript disabled
- **THEN** the matching hypothetical outcome for that application ID and position is the visible destination
- **AND** its alternate-example label distinguishes it from the unchanged baseline list and scheduling handoff
- **AND** the other application for the same student is not redefined or changed

### Requirement: Continue with eligible applications
The review page SHALL link back to campaign setup and forward to interview scheduling using existing relative files. The scheduling handoff SHALL identify the Shortlisted application IDs and distinguish them from Pending and Rejected applications.

#### Scenario: Open scheduling from review
- **WHEN** a reviewer activates Continue to Interview Scheduling in the sample campaign
- **THEN** `schedule.html` opens without JavaScript
- **AND** its draft candidates match the review page's shortlisted sample applications
- **AND** Pending and Rejected applications do not appear as scheduled candidates
