# Interview Scheduling Spec Delta

## Purpose

Help the Executive inspect shortlist-only interview assignments, understand scheduling problems, and distinguish an editable proposal from a valid confirmed schedule.

## ADDED Requirements

### Requirement: Schedule context and generation inputs
The scheduling page SHALL identify the campaign, application closing date, interview date, start/end window and uniform interview duration. Duration choices SHALL be 15, 20 or 30 minutes. It SHALL expose Generate Draft Schedule and explain that the displayed draft is a predefined example.

#### Scenario: Open scheduling independently
- **WHEN** `schedule.html` opens directly with JavaScript disabled
- **THEN** the schedule settings and sample draft already exist
- **AND** the interview date is later than the shared closing date
- **AND** every assigned interview in the displayed draft uses its selected duration

#### Scenario: Activate draft generation
- **WHEN** a reviewer activates Generate Draft Schedule with JavaScript disabled
- **THEN** the predefined draft is the visible destination with its actual date, window and duration shown
- **AND** the result is not described as a computation of arbitrary settings entered by the reviewer

### Requirement: Qualified people and available rooms
The prototype SHALL show interviewer-to-position qualifications, interviewer and applicant availability, and a selection of existing rooms. Applicants and interviewers SHALL be distinct fictional people. Each interview SHALL belong to one shortlisted application and use at most one interviewer and one room.

#### Scenario: Inspect an assignment's prerequisites
- **WHEN** a reviewer checks an assigned draft row against the sample resources
- **THEN** its interviewer is qualified for that position and its time is within both parties' stated availability
- **AND** no person is presented as both applicant and interviewer

### Requirement: Auditable draft assignments and counts
The draft SHALL display each shortlisted application's ID, applicant, position, time, interviewer, room and one status of Proposed, Conflict or Unassigned. Counts SHALL use the displayed rows as their denominator and SHALL sum to the total shortlisted applications.

#### Scenario: Reconcile the draft summary
- **WHEN** a reviewer counts the draft rows by status
- **THEN** the Proposed, Conflict and Unassigned counts match the summary exactly
- **AND** every eligible application appears once, including applications without a valid assignment

### Requirement: Genuine and explained conflicts
Every displayed Conflict SHALL identify the affected applications, overlapping interval and shared applicant, interviewer or room. A draft with any Conflict SHALL show confirmation as blocked and SHALL offer a Resolve or Edit affordance.

#### Scenario: Same applicant has two overlapping interviews
- **WHEN** two applications for the same student occupy 09:00-09:20 in the draft
- **THEN** both affected rows are marked Conflict and the explanation names both application IDs
- **AND** using different interviewers or rooms does not remove the applicant conflict

#### Scenario: Different applicants share an overlapping interviewer
- **WHEN** the separate interviewer-check example puts A01 and A04 at 09:00-09:20 with I01 in different rooms and explicitly gives both students matching availability in that example
- **THEN** A01 and A04 are identified as Conflict because I01 is assigned to both
- **AND** confirmation of that example is blocked even though applicants and rooms are different
- **AND** restoring A04 to its valid later assignment removes that overlap without changing baseline counts

#### Scenario: Different interviewers share an overlapping room
- **WHEN** the separate room-check example puts A02 and A03 in A101 at 09:20-09:40 with different students and qualified available interviewers
- **THEN** A02 and A03 are identified as Conflict because A101 hosts both interviews
- **AND** confirmation of that example is blocked even though applicants and interviewers are different
- **AND** returning A02 to A102 removes the room overlap without changing baseline counts

#### Scenario: Adjacent interviews do not overlap
- **WHEN** one interview ends at 09:20 and another using the same resource starts at 09:20
- **THEN** that adjacency alone is not described as a conflict

### Requirement: Unassigned applications retain eligibility
An Unassigned application SHALL show a specific lack of a qualified interviewer, common available time or available room, and an Assign Slot affordance. It SHALL remain shortlisted rather than becoming rejected because of a scheduling problem.

#### Scenario: No common slot fits the chosen window
- **WHEN** the sample availability does not permit a valid assignment within the draft window
- **THEN** the application remains in the draft as Unassigned with the reason stated
- **AND** the page explains which availability or window change can make assignment possible

### Requirement: Adjustment and saved-draft presentation
The page SHALL expose Edit, Resolve, Assign Slot and Save Changes affordances with relevant labelled assignment inputs or local example sections. A corrected example SHALL respect availability, qualifications and applicant/interviewer/room constraints. Saving a draft MUST NOT be represented as confirmation.

#### Scenario: Inspect a corrected assignment
- **WHEN** a reviewer opens the resolution example
- **THEN** the before/after assignments explain how the conflict is removed without creating another
- **AND** any draft-save example explicitly remains an unconfirmed schedule
- **AND** no operation claims to recompute or persist arbitrary inputs in the static prototype

#### Scenario: Activate schedule adjustment controls
- **WHEN** a reviewer activates Edit, Resolve or Assign Slot with JavaScript disabled
- **THEN** the corresponding application's assignment inputs and named correction example become the visible destination
- **AND** activating Save Changes reaches the corrected four-row draft labelled as unconfirmed
- **AND** baseline blockers and counts remain distinguished from the corrected example

### Requirement: Confirmation prerequisites and summary
The page SHALL present a confirmation summary and permit its illustrated confirmed state only for a consistent scenario with closed applications, no pending reviews, no unassigned shortlist and no conflicts. Blocked prerequisites SHALL identify the affected records or condition.

#### Scenario: Default draft contains blockers
- **WHEN** the default campaign still has a Pending review or the draft has a Conflict or Unassigned row
- **THEN** Approve and Confirm is disabled or otherwise natively unavailable for that draft
- **AND** the page identifies each category of blocker

#### Scenario: Inspect a valid confirmation example
- **WHEN** a reviewer opens the separately labelled ready-to-confirm sample
- **THEN** it accounts for every review and shortlisted application with no scheduling blockers
- **AND** its summary shows the date, uniform duration, assignment count and confirmation consequences
- **AND** it does not silently treat unresolved default-draft records as resolved

### Requirement: Confirmed schedules are read-only
The confirmed example SHALL carry a Confirmed state, display valid final assignments, and disable editing and regeneration for that example. It SHALL explain that campaign configuration and applications become read-only and that confirmation does not announce final recruitment results.

#### Scenario: Read the confirmed example
- **WHEN** a reviewer views the confirmed-state section
- **THEN** the assignments are readable and its editing controls are unavailable
- **AND** no acceptance, rejection, message delivery or actual persistent confirmation is claimed

#### Scenario: Activate confirmation of the valid sample
- **WHEN** a reviewer activates Confirm sample schedule from the separate valid summary with scripts disabled
- **THEN** the read-only Confirmed example becomes the visible destination
- **AND** its application IDs, date, times, interviewers and rooms match the valid summary
- **AND** the blocked default draft never gains an enabled confirmation action

### Requirement: Local timetable export and return navigation
The scheduling page SHALL provide an existing local timetable export whose rows match its labelled draft or confirmed example, and a relative link back to application review.

#### Scenario: Export the sample timetable
- **WHEN** a reviewer activates Export Timetable with scripts disabled
- **THEN** the local file opens or downloads without an external service
- **AND** its campaign, date, rows and statuses agree with the example named by the export
