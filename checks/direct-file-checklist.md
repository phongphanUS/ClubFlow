# Direct-file verification - outstanding manual checklist

Status: NOT RUN. Assistant localhost checks do not prove this requirement. The assistant browser tool previously rejected file:// access, so no bypass was attempted. Use this checklist in your own browser; enter only observations you actually make.

1. Open D:/PA2/index.html from File Explorer. Disable JavaScript in browser settings before reopening. Disconnect network for this check; a local preview server should not be needed.
2. Use browser responsive mode to set 360, 768 and 1280 CSS pixels. Repeat independently for review.html and schedule.html. Check the actual viewport width, page width, wrapping, buttons and visible content.
3. At each width inspect the campaign fields, review list with details open, and schedule states. Confirm no sideways page scrolling; use Tab/Enter/Space and check visible focus. Browser developer tools may read clientWidth/scrollWidth without adding scripts to the prototype.
4. Follow setup -> review -> scheduling and back with JavaScript off; open CV disclosures, sample forms and both local CSVs. Native controls should reach named sample sections. Record any failure and affected file/width.
5. Supply the observations below for the project record. Do not mark PASS because the HTTP preview worked.

| File | Width | Actual clientWidth / scrollWidth | Layout/keyboard/navigation observations | Result |
| --- | --- | --- | --- | --- |
| index.html | 360 | Not recorded | Not recorded | NOT RUN |
| index.html | 768 | Not recorded | Not recorded | NOT RUN |
| index.html | 1280 | Not recorded | Not recorded | NOT RUN |
| review.html | 360 | Not recorded | Not recorded | NOT RUN |
| review.html | 768 | Not recorded | Not recorded | NOT RUN |
| review.html | 1280 | Not recorded | Not recorded | NOT RUN |
| schedule.html | 360 | Not recorded | Not recorded | NOT RUN |
| schedule.html | 768 | Not recorded | Not recorded | NOT RUN |
| schedule.html | 1280 | Not recorded | Not recorded | NOT RUN |

Tester name/date/browser/version: not recorded. JavaScript disabled/network disconnected: not recorded. This template is not evidence until actual results are supplied. Tasks 2.3 and 5.1 remain unchecked.
