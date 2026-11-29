# PA3 C1–C2 browser verification

Codex ran these checks on 2026-11-29 in Microsoft Edge with JavaScript enabled. The production build ran through Vite Preview against the committed mock. A separate request verified the Dev proxy. The browser was restricted to loopback. The test used isolated ports because port 3001 was occupied.

| Check | Observed result |
| --- | --- |
| Public campaign | Preview displayed the published campaign from the API. A draft created in the live-demo fixture stayed private. Apply retained the selected position across sign-in. |
| Sign-in and session | Executive, Applicant and Interviewer reached their own workspaces. Tests covered required fields, invalid credentials, a single pending submission, wrong-role access, an invalid return URL, a rejected session, reload, sign-out, browser Back, protected direct links and the not-found route. |
| Slow mode | The loading state appeared and the mock logged one campaign request. |
| Error and recovery | The campaign and a previously signed-in Executive showed retry controls. After the mock returned to normal, each retry sent one request. The public page recovered without navigation. The Executive session recovered using its stored token without another sign-in. |
| Empty mode | The public campaign showed zero positions and no Apply links. The mock logged one campaign request. |
| Layout and accessibility | Twenty-four cases covered eight screens or route states at 360, 768 and 1280 px. Each had one `h1` and one `main`, no horizontal page scroll and standalone controls at least 44 px tall. The sign-in inputs had visible labels. Keyboard checks reached the skip link and visible focus. Eight sampled text/background color pairs ranged from 6.09:1 to 10.01:1. |
| Browser errors and external resources | Zero uncaught page errors and zero non-loopback requests during the run. |

[Browser results and selected mock request logs](browser.json)

Screenshots from the same run: [campaign at 360 px](campaign-360.png), [campaign at 1280 px](campaign-1280.png), [sign-in at 360 px](sign-in-360.png), [sign-in at 1280 px](sign-in-1280.png) and [Executive workspace at 1280 px](executive-1280.png).

The integrated C1–C11 walkthrough, rendered HTML validation and independent student checks are pending.
