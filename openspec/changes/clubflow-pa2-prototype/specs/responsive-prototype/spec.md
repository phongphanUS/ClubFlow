# Responsive Prototype Spec Delta

## Purpose

Make the Executive's three-page recruitment flow consistently usable, readable and independently inspectable across phone, tablet and laptop widths without JavaScript.

## ADDED Requirements

### Requirement: Independently available offline pages
The prototype SHALL provide `index.html`, `review.html` and `schedule.html` as directly openable files with local styles and assets. Every page's main content and navigation SHALL remain available with JavaScript disabled, without a build step or previous-page interaction.

#### Scenario: Open every file from the folder
- **WHEN** each HTML file is opened independently with JavaScript disabled and the network unavailable
- **THEN** its styled main content, sample data and navigation are available
- **AND** no runtime-generated content, remote font or external stylesheet is required

### Requirement: Predictable main-flow navigation
Each page SHALL show its current step and meaningful navigation through campaign setup, application review and interview scheduling. Navigation SHALL use existing relative file targets; in-page links SHALL name existing targets rather than empty placeholders.

#### Scenario: Traverse and return through the main flow
- **WHEN** a reviewer follows the main forward and backward links with scripts disabled
- **THEN** every destination exists and opens the expected screen
- **AND** the current page name and campaign context remain unambiguous

### Requirement: Observable prototype interactions
Every enabled core control SHALL reach a real local destination, operate a native disclosure, or perform a native form action with an identifiable visible result when JavaScript is disabled. Each predefined result SHALL name its sample scope. Intentionally unavailable actions SHALL expose the blocking condition rather than appear as usable inert controls.

#### Scenario: Exercise the interaction contract
- **WHEN** a reviewer activates each enabled core control by pointer or keyboard with scripts disabled
- **THEN** its destination exists and its visible result agrees with the control's label and application/campaign identity
- **AND** no enabled control is an empty button, a bare-hash placeholder or a JS-only action
- **AND** a blocked confirmation or read-only editing control remains unavailable with its reason visible

#### Scenario: Distinguish baseline data from alternate examples
- **WHEN** a reviewer visits a hypothetical screening or corrected-schedule result
- **THEN** the sample state is explicitly named and does not silently replace the baseline list, its counts or its eligible scheduling handoff
- **AND** the current screen's main content is already present on direct initial load

### Requirement: Responsive layouts without concealed overflow
Every page SHALL be readable at 360, 768 and 1280 CSS pixels without page-level horizontal scrolling, obscured content or clipped controls. Long content SHALL wrap. Desktop layouts SHALL make meaningful use of available space. A labelled, keyboard-accessible local table-scrolling region is the only permitted horizontal scrolling exception.

#### Scenario: Measure all nine page-width combinations
- **WHEN** each page is inspected at each required width
- **THEN** the actual viewport width matches the requested width and document scrollWidth does not exceed clientWidth
- **AND** no element exceeds the viewport except content inside an intentional table-scrolling region
- **AND** overflow hiding is not used to conceal a layout defect

### Requirement: Semantic and valid document structure
Every page SHALL have a descriptive title, language declaration, viewport metadata, appropriate header/nav/main/footer landmarks, exactly one h1 and sequential heading levels. Controls SHALL use native semantics; every form control SHALL have a visible associated label, and images SHALL have appropriate alternative text.

#### Scenario: Validate structure and meaning
- **WHEN** a reviewer checks the final page with W3C Nu and the browser Accessibility pane
- **THEN** W3C reports zero errors and the accessibility structure exposes meaningful names, landmarks and headings
- **AND** warnings, if present, are recorded without being misreported as errors

### Requirement: Keyboard and touch operation
Navigation, native disclosures and form controls SHALL be keyboard-operable with visible focus. Buttons and standalone links at phone width SHALL be at least 44 CSS pixels tall. Focus SHALL not be hidden by sticky content and essential information SHALL not depend on hover or color alone.

#### Scenario: Operate the prototype without a pointer
- **WHEN** a reviewer traverses the page using Tab, Enter and Space where appropriate
- **THEN** focus order follows the reading order, focus is visible and native controls remain operable
- **AND** the phone measurement finds no standalone navigation or action target below 44 pixels in height

### Requirement: Coherent readable visual system
The three pages SHALL share consistent typography, spacing, color and control treatment. Body text SHALL be at least 16 CSS pixels; body and button text SHALL achieve at least 4.5:1 contrast. Each page SHALL have a clear primary task, and statuses SHALL have readable text labels.

#### Scenario: Review design consistency
- **WHEN** a reviewer compares the three pages and examines their styling
- **THEN** a documented spacing scale is consistently used, no more than one CSS framework is loaded, and custom CSS contains no !important
- **AND** contrast measurements support the chosen text/background combinations

### Requirement: Content avoids misleading template claims
The prototype SHALL use original ClubFlow sample content without unsupported account/attachment verification claims or the brief's obsolete legal/support footer. It SHALL avoid unrelated pages or features outside the three-screen Executive flow.

#### Scenario: Inspect labels and footer content
- **WHEN** a reviewer reads the statuses, attachments and page footers
- **THEN** no Verified Student, 100% verified or equivalent university-verification promise appears
- **AND** the footer does not contain the copied 2025 copyright or placeholder Privacy Policy, Terms of Service and Support Center links
