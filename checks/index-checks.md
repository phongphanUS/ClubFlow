# Campaign page checks - stage 2

Date: 8 November 2026 (Asia/Saigon). Performed by the Codex assistant. These are actual localhost-preview and W3C observations, not independently performed student checks.

## Scope and outstanding check

The browser tool rejected navigation to `file:///D:/PA2/index.html` because its URL policy permits HTTP/HTTPS only. No alternative browser surface or raw command was used to bypass that restriction. Visual/native-control checks instead used the materially different local HTTP preview at `http://127.0.0.1:8765/index.html`.

**Direct opening from the folder remains NOT VERIFIED. Task 2.3 remains unchecked.** The HTTP results below must not be presented as proof that the direct-file requirement passed.

The review and scheduling files are not yet authored. Their relative destinations are correct in the campaign source, but successful cross-page navigation and valid Publish submission must be checked after those stages. No missing-page placeholder was created to fake completion.

## Source identity

- index.html SHA-256: `48c34078ea4ac81e839f5c0716ff674155c9527697741d287de9db7f4846b399`
- styles.css SHA-256: `6f8e3ecc24c07aede39d39ee3403e5ec6d7067c9aa4ba91deec7173b3d771aa3`
- No script, external font, framework or runtime asset dependency was added.

## Script-disabled viewport checks

JavaScript execution was disabled in the preview tab before reloads. Responsive device emulation produced the exact measured CSS widths; no app overflow was hidden. The initial ordinary desktop viewport reserved width for the platform scrollbar, so it was not used as the nominal 1280px evidence. Testing overrides were cleared afterwards.

| Requested width | Measured clientWidth | scrollWidth | Protruding elements | Standalone targets below 44px | Body font | Full-page PNG |
| --- | ---: | ---: | --- | --- | --- | --- |
| 360 | 360 | 360 | None | None | 16px | index-360.png, 360 x 9013 |
| 768 | 768 | 768 | None | None | 16px | index-768.png, 768 x 7167 |
| 1280 | 1280 | 1280 | None | None | 16px | index-1280.png, 1280 x 5786 |

The page includes all three positions, complete field groups and a long editorial title repeated as wrapping helper/preview content. Phone/tablet use a single content column; desktop uses side navigation and a form/summary grid. The actual images are in screenshots/. The desktop overview in checks/index-desktop-preview.png is an additional viewport image, not a replacement for the full-page capture.

One initial desktop probe ran immediately after navigation, before the stylesheet was ready, and reported unstyled short links. It was discarded after waiting for load and measuring the final page again; no CSS fix was made for that probe. The final desktop submit-button height was 49.33px. Raw final metrics are in index-browser.json.

## Native controls and accessibility

| Check actually performed | Result |
| --- | --- |
| Preview Campaign | PASS on HTTP preview with scripts disabled: reached #campaign-preview, displaying the student-facing sample |
| Required-field Publish validation | PASS: clearing campaign name blocked submission, focused campaign-name and set valueMissing=true; host-club value remained |
| Save as Draft with the required field empty | PASS: native validation bypass reached #draft-example; the predefined baseline was shown with no persistence claim |
| View date-error example | PASS: reached #campaign-errors and the specific illustrative date-order error |
| Keyboard skip navigation | PASS: Tab exposed the skip link with a visible solid outline; Enter reached #main-content |
| Labels | PASS: 21 form controls, each with an associated label |
| Headings and landmarks | PASS: one h1, sequential heading levels, and header/nav/main/footer present |
| Accessibility inspection | Inspected the browser accessibility tree, including named fields, headings and landmarks; 40 selected AX nodes saved in index-browser.json. This was not a student's manual Accessibility-pane inspection. |
| Same-page source destinations | PASS: unique IDs, no bare-hash links, and all same-page link targets exist |
| Publication destination | Source verified as relative review.html#applications-list. Successful publication navigation remains pending the review page. |

The initial high-level automated click timed out with scripts disabled; using native accessibility actions allowed the real interactions to run. A validator locator based on nearby text was replaced with its observed element ID. These are automation adjustments, not fabricated page defects.

## Rendered color checks

Calculated from computed foreground/background colors in the loaded page:

| Text/background combination | Contrast |
| --- | ---: |
| Body ink on canvas | 12.55:1 |
| Muted lead on canvas | 5.94:1 |
| Primary button | 7.18:1 |
| Secondary button | 7.18:1 |
| Success notice | 6.28:1 |
| Error notice | 6.34:1 |
| Selected navigation | 10.20:1 |

All seven inspected rendered pairs exceeded 4.5:1. The earlier 19-pair token calculation remains historical foundation evidence; its source hash refers to that earlier stylesheet snapshot.

## Actual W3C file-upload result

Uploaded the actual index.html file through the Nu HTML Checker's file chooser at `https://validator.w3.org/nu/`. The automatic security-verification page completed without any CAPTCHA interaction or bypass. The result identified index.html, checker version vnu 26.11.4, and reported no errors or warnings.

The saved actual visible result text is checks/validator-index.txt. Basic local source checks are supplemental and are not described as W3C results.

## Remaining work

- Direct-file opening at all three widths, blocked in the assistant's browser tool.
- Full forward/backward navigation after review.html and schedule.html exist.
- Remaining page screenshots, validator results and integrated nine-case pass.
- Student/team review, actual team details, assessment template and final self-assessment/package.

## Stage-3 follow-up

After review.html was implemented, the native Applications link, valid Publish submission and return-to-campaign navigation passed on the script-disabled localhost preview. The six baseline records and their 4/1/1 statuses were unchanged. See review-navigation.json and review-checks.md. This closes the earlier campaign-to-review dependency, not the outstanding direct-file or scheduling checks. Review-specific stylesheet additions retain the campaign palette/layout; the source hashes above identify the original stage-2 snapshot.
