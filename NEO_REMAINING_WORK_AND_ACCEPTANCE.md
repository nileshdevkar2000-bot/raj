# NEO — Remaining Work & Acceptance Register

**Baseline:** recovered NEO website + Offline Core Foundation 0.1.0 (local SQLite evidence retrieval, 15 department groups, 57 specialist agent entries as counted from the registry at build time). This is a development baseline, not a completed AI product. Preserve all existing website pages and assets.

## Verified in the recovered package
- Existing multi-page NEO website, department pages, agent/workspace screens, audit front/back room, approvals and audit-trail UI.
- Python local core binds to `127.0.0.1:8765`; SQLite document store; keyword evidence retrieval; department/agent routing; local `/health`, `/agents`, `/search`, `/assist`, `/ingest` endpoints.
- 15 department groups are present in `offline-core/neo_core/registry.json`.
- The core uses the Python standard library. The registry is not proof that every listed agent has an implemented workflow.

## Remaining work — ordered engineering backlog

| Priority | Workstream | Required implementation | Acceptance evidence |
|---|---|---|---|
| P0 | Local LLM | Install and pin a licensed local model; model adapter; prompt/version registry; bounded context; no cloud fallback | Internet disconnected; inference succeeds locally; model/version recorded; no external DNS/network calls |
| P0 | Document intelligence | PDF/DOCX/XLSX/CSV/HTML and scanned-PDF OCR; safe parsing; chunking; metadata; hashes; versioning; hybrid lexical/vector retrieval | Golden document corpus; exact page/sheet/cell citations; malformed-file and prompt-injection tests |
| P0 | Voice | Local STT/TTS models; Hindi/English/Marathi baseline; voice selection; push-to-talk and interruption handling | Audio test set, WER/latency measures, offline test and accessibility review |
| P0 | TrustCore | Authentication, RBAC/ABAC, department/tenant isolation, encryption, secrets, immutable audit events, approval gates | Negative authorization tests, threat model, key/backup recovery tests, audit tamper detection |
| P1 | Agent workflows | Implement and test each registry agent; typed inputs/outputs; workflow state; evidence requirements; escalation | Agent-specific acceptance tests and traceable evaluations; no empty “registered-only” agents |
| P1 | Website integration | Connect workspace UI to local API; error/loading states; session handling; upload/search/voice UI | End-to-end tests from UI to local core without internet |
| P1 | Enterprise connectors | Read-only-first SAP/LIMS/CDS/MES/ERP adapters; vendor-approved APIs; connector-specific permissions | Sandbox integration tests, reconciliation, no unauthorized write paths |
| P1 | Regulatory knowledge | Controlled, dated, jurisdiction-specific offline source packs; licensing and update/import workflow | Source provenance, effective dates, superseded-source handling and expert review |
| P2 | Validation package | Intended-use specification, risk assessment, URS/FS/DS, traceability, IQ/OQ/PQ, change control, SOPs | Approved validation evidence for the actual deployed configuration |
| P2 | Deployment & operations | Signed installer, dependency/model manifest, backup/restore, logging, upgrades, rollback, support diagnostics | Clean-machine install, offline upgrade/rollback, recovery drill |

## Department coverage to implement and verify

QC / Analytical; QA; QMS; Manufacturing & Production; R&D; Regulatory Affairs; Clinical Operations; Pharmacovigilance & Patient Safety; Supply Chain & Procurement; Audit & Inspection Readiness; Engineering & Maintenance; Validation & Qualification; EHS; Training & Competency; Data Integrity & Document Intelligence.

For every agent, define: intended use, prohibited use, input schema, output schema, source corpus, retrieval policy, prompt/model version, permissions, human approval point, failure behavior, evaluation dataset, acceptance thresholds, audit events and owner.

## Hard safety and product boundaries
- Offline means no cloud LLM, telemetry, remote fonts/CDNs, analytics, update checks or external network dependency at runtime. Audit the website assets as well as the Python backend.
- Local model inference is a draft assistant, not an authority. Never auto-release a batch, disposition material, approve CAPA, change a controlled record, submit a filing or send external communications.
- Retrieved files are untrusted data. Defend against prompt injection, malicious macros, decompression bombs, parser exploits and path traversal.
- Do not claim GxP validation, 21 CFR Part 11 compliance or regulatory approval until the deployed intended-use system has completed documented assessment and validation by the responsible organization.

## Definition of done
NEO is only ready for a production pilot when every P0 and P1 acceptance test passes, security and privacy risks are addressed, the intended use is approved, and the target deployment configuration has documented validation. A registry entry, mock response or successful health check alone is not completion.

## Current next action
Integrate and qualify a local LLM runtime, then build the document parser/retrieval evaluation corpus. Voice and department workflows proceed in parallel after their offline engines and test datasets are selected. The local server remains stopped unless an operator deliberately starts it.


## Demo corpus update — 29 November 2026
A local demo corpus has been added: 200 synthetic clinical-trial workflow scenarios, 120 synthetic quality-event cases, 15 department starter playbooks, an official-source register and authored source notes. These materials are explicitly labelled as synthetic or as nonbinding/draft source notes where applicable. They do not constitute real trial reports, FDA observations, approved SOPs or validated GxP records. The offline core database is preloaded for retrieval smoke tests.

Still required before production: authenticated server-side identity and department authorization, structured domain-specific loaders, complete document parsing and provenance, model/voice installation and offline verification, audit/backup controls, intended-use validation, regulatory applicability assessment and executed requirements traceability. Passing the current unit tests does not validate NEO for regulated use.
