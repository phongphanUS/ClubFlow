# Application Review - execution results

Date: 8 November 2026 (Asia/Saigon). Performed by the Codex assistant. The test design in review-test-plan.md was prepared before authoring the page. This report records actual outcomes rather than relabelling the original NOT RUN plan as historical passes.

Scope: script-disabled localhost preview, independent page loads, native browser interactions, actual file download and actual W3C file upload. Direct-folder opening remains unverified under the browser tool's previously observed HTTP/HTTPS-only URL policy; no workaround was attempted. These results do not close task 2.3 or claim student-performed tests.

## Source identity

- review.html SHA-256: `03f9b120ef09bb1e16f0b37e260a673a2c4f68d0389a84b4a1fadd3fe0d65e17`
- styles.css SHA-256: `1840b7b14408347cef2f0e1556c99f0e72ec3c9c6e25d8b3e18743d57bd85667`
- assets/applications-sample.csv SHA-256: `ca452711759faac4748a2799a7c314184bc22ea2e21825b7afd32ef862352498`
- No JavaScript or external runtime dependency was introduced. The repository needs no authoring helper or build step to open the delivered HTML/CSS.

## Case-by-case results

| Case | Result | Actual observation / evidence |
| --- | --- | --- |
| RV01 - independent page | PASS on localhost | Review opens without prior setup visit; correct title/h1, closed campaign and baseline records. review-browser.json |
| RV02 - totals and fixture | PASS | Six records A01-A06, five distinct students and statuses 4 Shortlisted / 1 Pending / 1 Rejected; DOM and CSV agree |
| RV03 - six detail links | PASS | All six native Review links reached the matching application; fragment navigation natively revealed its enclosing disclosure. review-actions.json |
| RV04 - selection retention | PASS | Set Screening status to Pending, opened A02 and returned to list; Pending remained selected without document reload |
| RV05 - six CV disclosures | PASS | Every local CV preview opened by pointer and closed/opened/closed through Enter; keyboard state sequence false/true/false. No remote CV resource is used |
| RV06 - sample filter | PASS | Native filter submission opened S01 example with only A01/A02; baseline total stayed 6 |
| RV07 - sample sorting | PASS | Visible sort result ordered A06, A05, A04, A03, A02, A01, matching timestamps from 4 November back to 24 October |
| RV08 - sample groups | PASS | Native group links reached #application-A01 and #application-A04; ranges represent all six baseline records |
| RV09 - 12 decisions | PASS | All six Shortlist and all six Reject buttons reached the correct visible hypothetical ID/outcome; no baseline status changed. review-actions.json |
| RV10 - application independence | PASS | Every outcome preserved all six baseline ID/status pairs, including A01/A02 as separate Content/Communications applications for S01 |
| RV11 - local CSV | PASS | Actual native download event observed; downloaded content exactly matched the UTF-8 asset; six exported rows matched the HTML baseline |
| RV12 - campaign links | PASS on localhost | Back to Campaign reached index.html#campaign-form; Applications reached review.html#applications-list. review-navigation.json |
| RV13 - valid Publish | PASS on localhost | Native valid submission reached review.html#applications-list with campaign name, six unchanged records and the correct 4/1/1 statuses |
| RV14 - scheduling handoff | PASS on localhost in stage 4 | Native Continue opened schedule.html#draft-schedule; four baseline IDs A01-A04 agree with review shortlist. See schedule-actions.json |
| RV15 - responsive layout | PASS on localhost | Exact CSS widths 360/768/1280; scrollWidth equals width, no protruding elements; selected A05 detail open. Stacked at 360/768 and side by side at 1280 |
| RV16 - targets/keyboard | PASS | No visible standalone target below 44px; Tab exposed a 48px skip link with solid outline and Enter reached #main-content; CV controls operated by keyboard |
| RV17 - semantics/labels | PASS | One h1, appropriate header/nav/main/footer, sequential heading outline and no unlabelled field; browser accessibility inspection recorded 20 selected visible-role nodes |
| RV18 - typography/colors | PASS | Body 16px at all widths; eight computed text/button/status pairs exceeded 4.5:1, minimum 5.94:1. review-browser.json |
| RV19 - W3C upload | PASS | Actual file upload named review.html, vnu 26.11.5, no errors or warnings. validator-review.txt |
| RV20 - full-page captures | PASS | Three final script-disabled PNGs saved at the exact widths; dimensions below |
| RV21 - relevant Fix these | PASS for delivered screens | Shared closing date, correct Application Review title, no obscuring drawer, consistent counts, fictional applicants distinct from Executive identity, no positive verification claim or copied legal footer |
| RV22 - records/commit | PASS | Commit `90fc254` records the review page, test design, guide, brief, AI log, checklist and actual evidence; no scheduling or student testing is claimed |

## Responsive evidence

| Width | clientWidth / scrollWidth | Arrangement with A05 open | Overflow / short targets | Full-page PNG |
| --- | --- | --- | --- | --- |
| 360 | 360 / 360 | Stacked | None / none | review-360.png: 360 x 7498 |
| 768 | 768 / 768 | Stacked | None / none | review-768.png: 768 x 5842 |
| 1280 | 1280 / 1280 | Side by side | None / none | review-1280.png: 1280 x 3695 |

Additional overview images, not substitutes for full-page captures: review-desktop-preview.png and review-mobile-details.png. Default A05 is open; other applications remain accessible through native disclosures and Review fragments with scripts disabled. No overlay or page-level overflow masking was used.

Computed color ratios: body 12.55:1, muted lead 5.94:1, Shortlisted 6.28:1, Pending 6.17:1, Rejected 6.34:1, primary and secondary buttons 7.18:1, role panel 11.93:1. Semantic color labels remain visible.

## Automation notes

- A DOM wrapper did not expose the time element's dateTime property during one probe; that null result was not accepted as a sorting pass. The actual expanded accessibility output showed the six IDs/timestamps in order, and a source/export comparison confirmed the dates.
- A transient read-only CDP evaluation timed out. A fresh accessibility snapshot was used before continuing; no page behavior was silently changed to accommodate it.
- All native actions used fresh accessible control identities. No runtime script was enabled to make application interactions work. Browser test overrides were restored after verification.
- The scoped UI/UX guidance favored flexible cards and readable in-flow details. A retrieved generic overflow-hiding example was rejected because the project forbids concealing layout defects.

## Outstanding scope

Direct-folder verification, scheduling-page navigation and the integrated final nine-case pass remain open. The user's earlier acceptance of the visual layout was not recorded as proof of a manual direct-file test. No assessment score, team identity, public deployment or Classroom submission was invented.

## Stage-3 handoff

21 of 22 planned cases passed within the stated localhost/static scope. RV14 remains waiting for stage 4. Commit `90fc254` contains the descriptive review-page implementation and evidence; task 3.4 is completed after that commit. Direct-folder testing remains separately outstanding.

Stage-4 follow-up: RV14 now passed by actual native navigation; all 22 review cases are satisfied within their stated localhost scope. The earlier stage-3 count is historical. Direct-file testing remains outstanding.
