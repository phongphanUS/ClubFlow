# Design

## Context

The existing repo contains the PA2 static prototype, earlier OpenSpec change and real Git history. The PA3 [endpoint inventory](../../../docs/api/README.md) contains 29 operations approved by the user on 2026-11-29. The PA3 rubric is the acceptance source for this milestone. The proposal and specifications describe the same C1–C11 scope.

## Goals / Non-Goals

**Goals**

- Target the highest scoring band of all nine rubric criteria. Give each criterion a reproducible check and actual evidence.
- Define, exercise and commit the API boundary before writing its browser callers.
- Make the delivered build work in the lecturer's offline browser setup, including direct routes and mode changes.

**Non-Goals**

- PA4 Express, database persistence and production authentication are later work.
- Additional feature scope and external submission are separate work. GitHub Actions is a PA5 evidence track that begins during PA3. The PA3 app and local ZIP are verified independently.

## Decisions

### Contract and review boundary

Use the approved endpoint inventory as the single list for contract drafting. Resolve the outstanding contract details for closing, publication, schedule drafts, assessments, result release and seed scenarios before finalizing the contract. Put exact payloads, errors and runnable examples in resource documents. Keep paths under relative `/api` and use one error shape. Use the lecturer's checker on a fresh mock in normal mode. Include examples in the order the checker sends them, and verify downloads separately for the aspects the checker does not inspect.

Keep draft, published and confirmed states explicit. Return blocker IDs and reasons from the API. Keep screening, schedule confirmation, assessment and releasing results separate. Document any product-owner decisions relied on, with their sources.

### Mock lifecycle and fixtures

Place the mock under `mock/` with Node built-ins and predictable current-phase fixtures. Treat A01 and A02 as separate records for the same fictional Student A. Include the four required account names `exec`, `studentA`, `int-content` and `int-comms`, stable IDs for routes and the full review/scheduling path, including missing or conflicted assignments. Use one campaign timeline and test both rejection and correction of an overlap. Define a repeatable setup for opening each grading route and another for creating the two applications during a live walk-through. A state-dependent route must explain what is needed if its record does not exist at mock startup.

Apply modes to complete responses, including nested lists. Use demo tokens that survive mock restarts and keep request logs free of token values and private form data.

### React application

Use React and Vite in `client/`, React Router with BrowserRouter, plain CSS and React-managed forms with native semantic controls. BrowserRouter fits the grader's index fallback. Vite dev and preview both forward `/api` to port 3001. Keep runtime assets local. Group screens by public and signed-in areas, with role-specific navigation through C1–C11 and obvious control names from the brief.

Keep auth in one shared context exposed through a hook. Restore the session on reload and preserve the return route for sign-in. Clear stored authentication on sign-out or 401. A transient 500 during a mock error-mode check must preserve a known session so protected data screens can still show their own Retry state. Use an API request layer for Bearer authorization, response parsing and field errors. Load resources by route or search state, cancel or debounce search, and reconcile mutations using the API response. Keep the review search, filters, sort and page when details close.

### Evidence and Git

Commit completed work before handing off each new assistant task so its changes can be inspected separately. Prefer scoped commits for the contract, mock and each functional step group. Record the genuine assistant prompt, changes, rejected changes and verification close to the work. For the highest AI-log band, capture any actual mistakes as they occur, with the check that caught them and the correction requested. If fewer than two real cases occur, record what was actually observed and reflect that in self-assessment.

### GitHub Actions evidence during PA3

Once the mock and client provide meaningful checks, document format, lint and test commands locally and run those same commands on every push to the team's private GitHub repository. Preserve the first PA3 run and its commit, then keep the workflow running through PA4. Record an actual failed run and its correction when observed. The PA5 dossier will link to these runs and include the Actions capture and clean-final gate outputs described in the checklist.

### Highest-band rubric traceability

| PA3 criterion | Max | Acceptance check and evidence |
| --- | ---: | --- |
| 1. Whole C1–C11 workflow | 25 | Walk all steps from app links and buttons across Visitor and all demo roles in the built preview. Show correct A01/A02 isolation, real conflicts, results and all Fix these items. Record each outcome. |
| 2. Routing, sign-in and state | 10 | Sign in, open every documented route directly and after reload, and test Back, a bad path, role refusal and the sign-in return path. Inspect the shared auth hook and Bearer requests. Confirm mutations update and review filters persist. |
| 3. Data from the API | 10 | Run each data screen in normal, slow, error and empty modes. Verify visible states, zero counts, retries after restart, no domain fixtures in components, and request volume including search. Use browser observations and mock request logs. |
| 4. Forms | 10 | Exercise sign-in, campaign rows, setup, application, notes, schedule and slot edit, assessment and result. Test accessible labels and inline local/API errors, retained values and pending double-submit protection. Test the PDF and word limits before transmission. |
| 5. Contract and mock | 15 | Check every endpoint against the inventory, roles and schemas. Run the lecturer's checker on a fresh mock. Compare walkthrough requests with the API table and inspect four modes, Node-only dependencies, Changes entries and Git ordering. |
| 6. Responsive, semantic, valid | 5 | Open every route at 360, 768 and 1280 px, record widths, inspect overflow and unobscured focus, and measure standalone phone targets. Verify semantics and obtain zero W3C errors on rendered main-screen HTML. |
| 7. Brief and project rules | 10 | Review actual assistant prompts in order and the current rules against stack, protected files, API-only data, UI states, dependencies, accessibility and acceptance checks. |
| 8. AI log | 10 | Check a per-task entry against its commits or evidence. Include the actual checks and, when observed, at least two concrete mistakes with the correction request and resulting change. |
| 9. Commit history | 5 | Verify contract then mock then frontend, real authorship, a descriptive commit for each step or coherent group, and separate assistant diffs. Inspect the actual Git history included in the ZIP. |
| **Total available** | **100** | **Claim only points supported by actual evidence.** |

## Risks / Trade-offs

- Dialog and route behavior can appear to work only after navigation from another page. Test deep links and reload from freshly seeded state, and use a meaningful prerequisite message for later phases.
- One phase of the fixture can accidentally invalidate another. Walk publish through result in one campaign timeline, and check both distinct A01/A02 decisions and adjacent slots.
- API drift can make demos appear to pass while the mock and client diverge. Commit the approved contract first, check staged changes and compare runtime requests to the documented table.
- An app that works via the dev server can fail as a submission. Build after the last source change and verify the packaged output, including hidden Git metadata, from a clean folder.

## Migration Plan

1. Preserve the PA2 baseline and existing evidence. Use the approved inventory and resolve remaining contract details with the team.
2. Approve and commit the full contract, then verify and commit the mock.
3. Build React in functional groups and run final acceptance against the submitted client build. PA4 can point the same client API calls at Express on the same port.
