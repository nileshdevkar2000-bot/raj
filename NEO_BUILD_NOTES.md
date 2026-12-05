# NEO implementation build notes

## What was added
- Preserved the existing 85-file NEO website archive contents unchanged.
- Added `offline-core/` as a separate local-only Python foundation.
- Registered 15 departments and 57 specialist workflow-agent IDs.
- Added local document ingestion for TXT/Markdown/CSV/JSON, SQLite persistence and ranked keyword retrieval.
- Added loopback-only HTTP endpoints and CLI.
- Added voice adapter contracts for English/Hindi/Marathi and male/female voice selection; no speech model is falsely represented as installed.
- Added guardrails: source evidence, uncertainty state, human approval, no autonomous external communication or controlled-record mutation.
- Added automated tests.

## Architecture
Browser UI (existing static website) -> local adapter/API (127.0.0.1:8765) -> department router -> local evidence index (SQLite) -> human review.

## Deliberate exclusions
No cloud calls, API keys, telemetry, online model downloads, remote database, autonomous GxP decisions, e-signatures or integrations to live LIMS/MES/ERP/CDS. Those require separate security, validation and authorization work.

## NextGen architecture pack additions (1 December 2026)
- Added platform architecture v2, multimodal model/training plan, governed public-source catalogue, agent implementation contract and release gates at the package root.
- Fixed local threaded SQLite access using an explicit re-entrant lock, WAL mode and busy timeout.
- Fixed `/search?q=...` route parsing so query strings no longer cause a 404.
- Verification: 7/7 unit tests pass; local health and demo-stats endpoints respond; 48/48 concurrent HTTP search requests succeeded in a 12-worker test.
- Scope remains an engineering foundation. The model weights, STT/TTS weights, vision models, production identity controls and full document parser stack are not bundled.
