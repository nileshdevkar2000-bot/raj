# NEO release gates and implementation roadmap

| Gate | Deliverable | Exit test |
|---|---|---|
| P0.1 | Stabilize local backend | parallel requests, restart recovery, bounded inputs, clear health status |
| P0.2 | Local model runtime | inference succeeds with internet disconnected; model checksum/version logged |
| P0.3 | Document ingestion | PDF/DOCX/XLSX/CSV/HTML/TXT; page/sheet/cell citations; malformed-file tests |
| P0.4 | Hybrid evidence retrieval | golden-query recall and citation accuracy thresholds agreed and passed |
| P0.5 | Website integration | user can ask from Agent page, upload/search, see citations, and receive failures clearly |
| P0.6 | Voice | offline STT/TTS for each declared language; audio evaluation; push-to-talk and transcript confirmation |
| P0.7 | Security | identity, server-side department/tenant checks, audit events, egress controls, backup/restore |
| P1.1 | 57 agent workflows | each has schema, source set, tests, permissions, owner and review boundary |
| P1.2 | Multimodal | OCR/layout, audio and image support with task-specific evaluation and limits |
| P1.3 | Connectors | sandboxed read-only connector tests and reconciled source-of-truth mapping |
| P2 | Production qualification | intended use, risk assessment, requirements traceability, IQ/OQ/PQ, SOPs, training and approval |

## Completion criteria
The ZIP file size is not a quality metric. NEO is complete only when the declared capabilities actually run, tests pass, evidence is traceable, access boundaries are enforced and deployment instructions reproduce the result on a clean machine. Large model weights and large research datasets should be delivered as separately versioned, licensed downloads with checksums, not copied blindly into a ZIP.
