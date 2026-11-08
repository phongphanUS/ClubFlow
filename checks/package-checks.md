# Local repository archive checks

8 November 2026 (Asia/Saigon). Assistant-performed local packaging and verification. The user explicitly confirmed the self-assessment total of 91/100 with "Chốt 91 đi".

## Delivered artifact

- Name: 24127099-24127510_91.zip, outside D:/PA2 in D:/PA2-delivery.
- One enclosing PA2/ directory with the selected submission files: hidden .git, local pages/assets, rules/four required English documents, nine screenshots, actual checks and the tracked active OpenSpec plan referenced by the documents.
- Excluded: node_modules, tmp, .venv, __pycache__, submission, existing ZIPs, .agents, source assignment PDFs, course-template originals, Claude_slide.txt, unused/untracked OpenSpec samples and checks/brief-page-*.png. No working source file was moved or deleted.
- Final SHA-256, exact entry count, byte size, extracted folder and Git HEAD are in 24127099-24127510_91-verification.json delivered beside the ZIP. The final receipt is external to avoid a checksum that would have to include itself.

## Actual verification

| Check | Result |
| --- | --- |
| Approved filename and total | PASS: IDs 24127099 and 24127510 in ascending order, report sum 91 |
| Archive CRC | PASS: ZipFile.testzip returned no corrupt member |
| Safe enclosing path | PASS: exactly PA2/, no absolute path or parent traversal member |
| Complete selected file set | PASS: archive entries matched selected working-folder files exactly, including hidden .git |
| Byte hashes | PASS: every archived file matched its source, then every extracted file matched the archive |
| Required files/evidence | PASS: pages/CSS/rules/four documents/.git/HEAD/config/index, nine correctly named captures and three validator results |
| Exclusions | PASS: no node_modules or listed development-cache directory |
| Extracted relative targets | PASS: 95 href/action/formaction/src references point to existing extracted files and valid fragments |
| Extracted Git | PASS: git fsck --no-reflogs succeeded and the archived HEAD is readable |
| Browser direct-file opening/navigation | NOT VERIFIED: the existing browser-tool file:// restriction remains unresolved; no alternate surface or bypass attempted |
| External submission | None: no Classroom submission or public deployment |

checks/package-initial-verification.json records the first successful assembly, before this packaging-record commit; it is labelled as an initial snapshot. The archive is rebuilt afterward to include this report and the latest authentic Git history, and the complete checks are rerun. Use the companion receipt beside the delivered ZIP for final archive identity/counts.

## Accurate task status

Task 6.2 is complete after the user's score confirmation. Task 6.4 has passed assembly/entry/extraction/source-target checks but remains unchecked because its browser opening/navigation check has not run. Tasks 2.3 and 5.1 remain unchecked for the same direct-file condition. The archive and reviewed report are presented under task 6.5 with the remaining limitation disclosed. Do not describe the entire OpenSpec change as complete or archive it.

## User-requested packaging correction

The user noticed extra input/tool files in the first ZIP. The initial selection was too broad. The replacement uses an explicit submission allowlist, keeps the complete authentic .git, and includes the active tracked OpenSpec artifacts to preserve existing documentation/rules references. It omits the original PDFs/templates, slide link, local skills, unused OpenSpec samples and PDF reference renders. The previous ZIP is backed up outside the source repository; final checks and removed paths are in the companion verification receipt. Historical initial-assembly receipts and inventory snapshots describe the earlier package and do not define the corrected entry set. The approved total remains 91.
