# PA3 mock verification

Date: 2026-11-29. Codex ran these checks in the team workspace using Node v24.22.2 and freshly started loopback mock processes. No independent student run was observed in this task.

| Check | Actual result |
| --- | --- |
| Lecturer's contract-check.mjs | 63/63 examples, all 29/29 endpoints, zero FAIL lines. |
| Request log | 67 request lines. The checker accounted for 63 example requests plus four automatic sign-ins for aliases referenced by the examples. Every method, path and status matched in order. |
| Normal mode | Published seed loaded. The test measured 204 ms for the first public fetch. The lecturer checker measured 153–188 ms for its 63 example requests. |
| Slow mode | A protected detail read took 2,023 ms and reached the original submitted A01 after restart using the existing token. |
| Error mode | The protected read returned the documented 500 error. Sign-in still returned the same demo token. |
| Empty mode | Listed records, nested lists, setup options and schedule blockers were empty. List counts were zero and the CSV contained only its header. |
| Live demo and files | Started with no campaign. Verified draft validation, publication, separate A01/A02 records, duplicate submission, access refusal, applicant/interviewer/room overlaps, blocked confirmation, lock and PDF/CSV downloads. |
| Additional HTTP integration checks | 7 passed, 0 failed. |

The lecturer checker records four informational notes for the PDF and CSV examples. Those responses deliberately have no JSON body in the contract. The local tests checked the returned file headers, PDF bytes and reference table, CSV headings and expected rows, and CV visibility by assignment.

The checker came from the [PA3 Classroom attachment](https://drive.google.com/file/d/1O0K3il6i95jA45MyBFr-byNJKCzBRVQu/view) and was run unchanged. SHA-256: D232D042C293BB1C006D005D2BDAC6FF32D30C48895128C4DDF6B3E65BB37658. The recorded checker origin was http://127.0.0.1:59105, assigned by the OS using PORT=0. The pre-existing service on port 3001 was left running.

Run the project's HTTP checks with `node --test mock/mock.test.mjs`. To replay the lecturer checker, start a fresh standard mock in normal mode, then run `node <path-to-contract-check.mjs> --base http://127.0.0.1:<port> --repo .` from the project root with the port printed at startup.

Evidence: [lecturer checker output](pa3-contract-check.txt) and [HTTP integration outcomes](pa3-mock-tests.txt). The captured text has trailing whitespace removed for repository formatting.
