# Campaign Setup Spec Delta

## Purpose

Enable an Executive to inspect and prepare one ClubFlow recruitment campaign through an understandable static prototype of campaign configuration and publication.

## ADDED Requirements

### Requirement: Campaign identity and application period
The campaign page SHALL display editable, visibly labelled fields for campaign name, host club, description, opening date, closing date and application instructions, using realistic sample content for the same campaign referenced by the later pages.

#### Scenario: Open campaign setup directly
- **WHEN** a reviewer opens `index.html` with JavaScript disabled
- **THEN** the campaign fields and their sample values are present without a preceding interaction or network request
- **AND** the opening date precedes the closing date and the interview date follows the closing date across all three pages

### Requirement: Departments and recruitment positions
The page SHALL present departments and their positions, including a positive vacancy quota, job description and requirements for each position. The prototype SHALL include more than one position and at least one long realistic title.

#### Scenario: Inspect a position on a phone
- **WHEN** a reviewer reads recruitment positions at 360 CSS pixels
- **THEN** the department, position, quota, description and requirements remain readable
- **AND** the long title wraps without increasing the page width

### Requirement: Draft and publication presentation
The page SHALL expose Save as Draft and Publish Campaign affordances and distinguish their purposes. Draft, publication readiness and validation examples SHALL be identified as prototype states; the page MUST NOT claim an actual persistent save or publication.

#### Scenario: Inspect publication readiness
- **WHEN** a reviewer inspects the setup form and its publication area
- **THEN** required information, date-order expectations and the draft-versus-published distinction are clear
- **AND** the invalid example identifies a specific missing or inconsistent field while retaining the other sample values

#### Scenario: Required field is empty
- **WHEN** a reviewer clears a required field and submits a native form configured for validation
- **THEN** the browser blocks submission and identifies the required field without JavaScript

#### Scenario: Activate the draft demonstration
- **WHEN** a reviewer activates Save as Draft with JavaScript disabled
- **THEN** a predefined draft summary for the campaign becomes the visible destination
- **AND** a return control leads back to the setup form
- **AND** the summary is identified as a sample rather than confirmation that arbitrary form edits were saved

#### Scenario: Activate publication with valid sample fields
- **WHEN** a reviewer restores all required sample fields and activates Publish Campaign with scripts disabled
- **THEN** native form submission opens the received-application sample in review.html
- **AND** the prototype makes no claim to persist arbitrary edits or to validate arbitrary cross-field date order

### Requirement: Student-facing preview
The page SHALL provide an accessible campaign preview showing the campaign description, application period, instructions and available positions. The preview SHALL use the same sample campaign information as the setup form and remain accessible without JavaScript.

#### Scenario: Open the preview
- **WHEN** a reviewer activates Preview Campaign
- **THEN** a local preview section or native disclosure displays the sample campaign content
- **AND** the preview does not imply that arbitrary edits have been saved or published

### Requirement: Continue to received applications
The page SHALL provide main-flow navigation to `review.html` using a relative anchor or native form action. The prototype SHALL identify the next page's applications as fictional submissions received after publication rather than records created by navigating.

#### Scenario: Continue with scripts disabled
- **WHEN** a reviewer follows Applications from the campaign page with JavaScript disabled
- **THEN** the application review file opens for the same sample campaign
- **AND** no link in the main flow depends on an onclick handler, a bare hash or a missing file
