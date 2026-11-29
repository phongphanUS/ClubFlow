# Recruitment API

## Purpose

Provide a documented interface for ClubFlow's browser workflows that behaves consistently on the PA3 mock and can be implemented by the PA4 server.

## ADDED Requirements

### Requirement: Complete recruitment API contract
The project SHALL document every C1–C11 API operation before the browser uses it, including its access, inputs, field limits, success response and applicable errors.

#### Scenario: An endpoint can be exercised from its documentation
- **WHEN** a reviewer selects an endpoint used by the browser
- **THEN** the API inventory identifies its method, path, roles and resource document
- **AND** at least one paired request and response can be executed on the mock
- **AND** the shared error shape and applicable field, authentication, access, missing-resource and workflow errors are defined

#### Scenario: The lecturer checks the entire contract
- **WHEN** the checker runs all examples against a freshly started mock in normal mode
- **THEN** the examples run in the documented order and the actual status and response shape match the examples
- **AND** required file responses can be checked for the declared content type and actual file content
- **AND** an endpoint change after frontend use is traceable to its dated reason in the relevant Changes section

### Requirement: Session and data access
The API SHALL identify protected callers using a Bearer token and enforce role, ownership and assignment before releasing data or accepting actions.

#### Scenario: The same resource is requested by different people
- **WHEN** an Executive, owning Applicant, unrelated Applicant or assigned Interviewer requests an application or CV
- **THEN** only the documented access for that role and resource is allowed
- **AND** unrelated users cannot read private records or a CV
- **AND** Applicant and Interviewer responses exclude internal screening notes

#### Scenario: A protected request has no valid token
- **WHEN** a protected request has no valid token or the signed-in role lacks access
- **THEN** the API returns the documented 401, 403 or resource-hiding 404 response as applicable

### Requirement: Repeatable mock state
The mock SHALL start from a known fictional dataset, update state in memory, emit one line per request with method, path and status, and restore the starting data after restart.

#### Scenario: The grader opens a documented route directly
- **WHEN** the reviewer starts the mock and opens a documented route for a seeded record or a later workflow phase
- **THEN** there is either a fixture with the documented ID or an explanation of the required prior step
- **AND** the seed includes the four rubric demo accounts and distinct A01 and A02 records for Student A

#### Scenario: A mode change restarts the mock
- **WHEN** the server restarts to change its mode
- **THEN** the existing valid demo token still identifies the account
- **AND** a refresh or retry can use the starting dataset without another sign-in

### Requirement: Four mock response modes
The mock SHALL provide normal, slow, error and empty modes without changing the frontend API paths or configured base URL.

#### Scenario: Response timing or failure changes
- **WHEN** the frontend sends an API request in normal, slow or error mode
- **THEN** normal responds after approximately 150 ms, slow after approximately two seconds, and error returns the documented 500 shape except for sign-in

#### Scenario: Empty mode preserves response types
- **WHEN** the mock returns an object or list in empty mode
- **THEN** every list is empty, including lists nested in an object
- **AND** singleton resources remain available and list-related counts are zero where applicable
