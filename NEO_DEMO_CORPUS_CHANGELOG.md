# NEO demo corpus update — 29 November 2026

## Delivered in this package
- 200 synthetic clinical-trial workflow scenarios across 50 conditions and four phases.
- 120 synthetic quality-event cases: 40 deviation, 40 OOS and 40 OOT.
- 15 department starter playbooks mapped to the existing 15-department / 57-agent registry.
- 14 official-source register entries linking to FDA, ICH, CDSCO, European Commission and WHO resources.
- 7 authored, concise regulatory/source notes.
- 6 source-linked public FDA case summaries: 3 warning letters and 3 clinical/bioanalytical data-integrity notifications.
- 353 local evidence documents preloaded in `offline-core/data/neo_local.sqlite3`.
- Local API endpoint `/demo-stats` reports the demo corpus counts and indexed document count.

## Evidence and status labels
Synthetic clinical and quality cases are clearly marked and are not real trial reports, patient data, GMP records, OOS/OOT results, CAPAs or FDA Form 483 observations. Public FDA case summaries are paraphrases linked to the source documents; they are not full copies of warning letters or 483s. Official-source notes are authored summaries and do not replace current source text.

## Verified checks
- 15 departments and 57 specialist agents are registered.
- 353 documents indexed in the local SQLite evidence store; zero ingestion errors.
- 7 automated unit tests passed.
- Python compilation passed.

## Not claimed
This package is not a validated GxP system, validated clinical decision-support system, approved SOP repository, production multi-user service, or complete regulatory library. Full PDF parsing, authenticated server-side authorization, formal audit-trail/backup controls, local model and voice-pack installation, requirements traceability and intended-use validation remain separate release gates. Keep human approval for all regulated decisions.
