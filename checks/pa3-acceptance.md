# PA3 acceptance evidence

Codex ran the browser checks in Microsoft Edge with JavaScript enabled against Vite Preview and the committed mock on loopback. The browser blocked non-loopback requests. Separate browser contexts represented the Executive, Applicant, Interviewer and Visitor. The records in the walkthrough are fictional.

| Check | Observed outcome |
| --- | --- |
| C1–C6 | One live-demo campaign began as a private draft. The Executive edited, previewed, published and saved it, then configured interview slots and eligibility. The Applicant submitted different positions as A01 and A02. Invalid inputs stayed in the form. A duplicate submission took the Applicant to the original record. Application closure refused a new submission. |
| C7–C9 | The Executive checked a protected CV, exported the applications, shortlisted the records separately, generated a schedule, created and fixed a genuine overlap and exported the draft. Confirmation refused the conflicting schedule and accepted the corrected draft. Further campaign, setup, screening and schedule controls were read only. |
| C10–C11 | The assigned Interviewer read the Content CV and submitted an assessment. The Executive saved a private result and published A01. Student A saw exactly one notification and the published result on A01. A02 remained unreleased. |
| Contract | The browser exercised all 29 documented operations. The lecturer checker passed 67 of 67 examples on a fresh standard mock, including the four numbered demo logins. |
| Routes and viewport sizes | Twenty-two direct route or access states at 360, 768 and 1280 px accounted for 66 cases. Six additional states in the same walkthrough accounted for 18 more. All cases had one h1 and main landmark, associated form labels and no horizontal page scrolling. At 360 px the measured interactive targets were at least 44 px tall. Review and schedule tables used labelled, focusable local overflow. |
| Rendered HTML | The Nu Html Checker inspected 23 captured documents, including the open application form. The local validator found zero errors. |
| Text and focus | Twelve sampled text/background pairs had a minimum contrast of 6.09:1. The keyboard skip link was clipped until focused. A public campaign edit preserved the Vietnamese text “TP. Hồ Chí Minh” through the API and rendered view. |
| Modes and request volume | Sixteen data routes ran in normal, slow, error and empty mode, with the direct interview detail showing its confirmation prerequisite on the starting fixture. Every error recovered without full-page navigation or another sign-in. The search check recorded one request for a burst of typing. |
| Local build | The integrated browser recorded zero uncaught page errors and zero requests to other hosts. The mock and Vite Preview used isolated ports because port 3001 was occupied. |

[Integrated browser measurements and network statuses](pa3-integrated.json) · [Mode matrix and Retry requests](pa3-modes.json) · [Lecturer checker output](pa3-contract-final.txt) · [Rendered HTML validation](pa3-html-validation.txt)

The refreshed build tested all four numbered accounts and 27 additional viewport cases. These checks covered the role menu, mobile filters, keyboard focus when application details open and close, form section links, and the schedule's first action.

The sign-in follow-up checked the original path, query and fragment after login, same-tab reload, and an Applicant returning to `/applicant` when opening an Executive route. Neither the signed-out guard nor the wrong-role guard sent an Executive data request. The follow-up also verified field-level rejection of a short scheduling window before any request, and recovery from an existing campaign. [UI follow-up evidence](pa3-ui-followup.json) · [Classroom reading](https://classroom.google.com/c/ODg3NzU5NzcwNzk5/m/OTAwODczNjQxNTQx/details)

## Eight project-brief corrections

| Item | Evidence |
| --- | --- |
| Shared dates | The live campaign opened on 20 October and used one November application deadline and a 10 November interview schedule. The Executive's early close updated the public state. The generated slots matched the saved setup. |
| Correct page identity | Direct-route measurements recorded distinct h1s for campaign editing, public campaign, review, scheduling, confirmation, results and the role-specific screens. |
| Review details remain readable | The detail is in document flow below the list at 360 and 768 px and beside it at 1280 px. At smaller widths only the table can scroll horizontally. |
| Correct counts | Review statistics came from the unfiltered API aggregate. The schedule totals matched the API's proposed, unassigned, conflict and confirmed rows. Filtered and full-page CSV checks matched the returned records. |
| Genuine overlaps | Assigning A01 and A02 to the same slot, interviewer and room flagged each overlap. Moving A02 to the adjacent 09:20 slot cleared all three. |
| Distinct roles | Student A owned A01 and A02. The separate Content Interviewer account could view the assigned CV and assess it. The Communications Interviewer was refused the same direct interview route. |
| Supported claims | The UI presents application and scheduling states from the API. The source audit found no unsupported student-verification badges or promises. |
| Original footer | The app has the ClubFlow header and task navigation. The source has no template footer text or placeholder legal links. |

[Review at 360 px](pa3-final-screens/review-detail-360.png) · [Review at 1280 px](pa3-final-screens/review-detail-1280.png) · [Schedule conflict](pa3-final-screens/schedule-conflicts-1280.png) · [Application form](pa3-final-screens/application-form-360.png) · [Published result](pa3-final-screens/published-content-1280.png)

## Reproduce locally

1. Follow [FRONTEND.md](../FRONTEND.md). Start the live-demo mock and open Vite Preview. Use the fictional demo credentials. The mock clock is fixed at 2 November 2026.
2. Sign in as Executive. Create a campaign with an opening of 20 October, closing of 5 November and two positions named Content and Communications. Preview, save and publish it. Add 20-minute interview slots on 10 November at 09:00 and 09:20 Vietnam time. Save slots first, then give the Content Interviewer both positions and both slots, choose Room 101 and save again.
3. Sign in as Student A from the public page. Submit once to each position with a fictional PDF and both slots. Return as Executive, close applications, review both records and shortlist them. Generate a draft for 09:00–09:40. Edit A02 into A01's slot to see three conflicts, then restore its adjacent slot. Save, export and confirm.
4. Sign in as the Content Interviewer and submit the Content assessment. Release A01's result as Executive. Check the notification and Pass on A01 as Student A, then open A02 to confirm its result is still unpublished.
5. For reproducible starting IDs, restart the standard fixture. Open the documented routes at the three widths. Change `MOCK_MODE` and restart on the same port for each mode. To check Retry, switch from error back to normal and click it in the same tab. Use the mock terminal to inspect method, path and status.
6. To validate rendered HTML, open the settled screen in the browser and save its document with the HTML doctype. Pass the saved files to the standalone checker using `vnu --format text <files>`. [Nu Html Checker](https://validator.github.io/validator/)
7. Inspect `git log --oneline -- docs/api mock client`. The order is contract `f807725`, mock `50e6bfe`, React C1–C2 `8398267`, C3–C6 `fdd9bcb`, C7–C9 `06e482a`, and C10–C11 `2fcc1c3`. The first verified PA3 Actions run and its clean local counterpart are recorded separately. [CI evidence](pa3-ci.md)

These results describe assistant-run checks. An independent run by the students and the lecturer's grade are separate evidence.
