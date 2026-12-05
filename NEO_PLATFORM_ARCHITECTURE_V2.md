# NEO Next-Generation Multimodal Pharma AI — Architecture Blueprint v2.0

**Status:** architecture and engineering specification; not a claim that every subsystem is already implemented.  
**Baseline preserved:** recovered NEO website + Offline Core Foundation + local demo corpus.  
**Operating principle:** evidence-first, offline-capable, multimodal, department-routed, human-governed.

## 1. Product objective

NEO is a pharmaceutical and life-sciences work platform, not a generic chat window. A user can ask in natural language or voice, select or be routed to an authorized department, upload a controlled document, search historical records, request an analysis, and receive a draft with source-level evidence, uncertainty, and the next human action. The same user experience can run against a local model when disconnected or an explicitly enabled online model service when connected. Online mode must never silently transmit tenant documents to an external provider.

## 2. Target architecture

```mermaid
flowchart TB
  U[Desktop / Browser / Mobile UI] --> UX[Conversation, Upload, Voice, Workflow UI]
  UX --> GW[Local API Gateway + Identity]
  GW --> POL[Policy Engine: RBAC / ABAC / Tenant / Purpose]
  POL --> ORCH[NEO Orchestrator]
  ORCH --> ROUTER[Department + Specialist Agent Router]
  ROUTER --> AGENTS[Typed Workflow Agents]
  AGENTS --> RET[Hybrid Retrieval: BM25 + Vector + Metadata]
  RET --> STORE[(Evidence Store + Object Store)]
  AGENTS --> MODEL[Model Gateway]
  MODEL --> LOCAL[Local LLM / Vision / Speech Models]
  MODEL --> ONLINE[Optional Approved Online Model]
  AGENTS --> TOOLS[Read-only Connectors: LIMS / CDS / MES / ERP / CTMS]
  ORCH --> AUDIT[Append-only Audit Events]
  AGENTS --> APPROVAL[Human Review / e-Signature Boundary]
  APPROVAL --> SYS[Authorized System of Record]
```

### Runtime planes
- **Experience plane:** NEO website, responsive workspace, accessible text/voice interface, document viewer, source citations and review queue.
- **Control plane:** identity, session, department and tenant authorization, policy evaluation, model selection, rate limits, secrets, audit event generation.
- **Intelligence plane:** orchestration, typed specialist agents, retrieval, reranking, model inference, speech and vision adapters.
- **Evidence plane:** original files, parsed text, page/sheet/cell anchors, source metadata, hashes, version history, effective dates, access labels and retention.
- **Integration plane:** read-only connectors first; write operations only through separately approved workflow APIs with human authorization.
- **Operations plane:** offline installer, model/package manifest, monitoring, backup/restore, signed updates, evaluation and validation evidence.

## 3. Model strategy — do not confuse retrieval with training

1. **Base model:** select a locally runnable, commercially/licence-compatible instruction model after benchmark testing on the target hardware. Keep model weights separate from the application ZIP; publish exact model name, quantization, checksum, licence and hardware profile in `MODEL_MANIFEST.json`.
2. **RAG first:** index authorized, current source documents. At query time retrieve evidence, rerank it, build a bounded context, generate a draft, and attach exact citations. This is the safest way to keep regulations and SOPs current without repeatedly retraining the foundation model.
3. **Fine-tuning later:** use curated, de-identified, permissioned examples for response style, classification or structured extraction. Do not fine-tune on uncontrolled Google search results, confidential company records, identifiable patient data, or synthetic cases as if they were ground truth.
4. **Specialist models:** evaluate dedicated models for speech-to-text, text-to-speech, OCR, document layout, image interpretation, biomedical entity extraction and tabular/time-series tasks. Model selection must include licence, language coverage, safety, accuracy, latency and offline operation.
5. **Model gateway:** one interface for local and approved online inference. Default to local. Online calls require explicit tenant policy, data classification approval and user-visible disclosure; no silent cloud fallback.
6. **Model governance:** immutable model/version registry, prompt versions, evaluation report, approved-use list, rollback, drift monitoring and change-control record.

## 4. Multimodal capabilities

| Modality | Ingest | NEO task | Required evidence / safety |
|---|---|---|---|
| Text | SOP, protocol, report, email export, guidance | Q&A, drafting, comparison, summarization | page/section citation, version/effective date |
| PDF / scanned PDF | native text + OCR/layout | extract tables, forms, signatures/fields | page coordinates, OCR confidence, original retained |
| DOCX / XLSX / CSV | paragraphs, tables, formulas, sheets/cells | compare versions, trend and reconciliation | sheet/cell or paragraph anchors; formulas not silently flattened |
| Images | microscopy, pathology, radiology, lab images | research support and image triage | modality, acquisition metadata, quality checks, no standalone diagnosis |
| Audio | meetings, dictated notes, voice command | transcription, diarization where justified, voice Q&A | speaker consent, transcript confidence, original audio access policy |
| Video | approved training or procedure footage | step extraction, training aid, event timeline | timestamps and frame references; not proof of GMP execution |
| Time series | instruments, sensors, wearables | anomaly/trend support | calibration, provenance, sampling interval, missingness and units |
| Structured data | CTMS, LIMS, MES, EHR, ERP | cohort summaries, reconciliations, workflow state | schema mapping, provenance, permission and audit |

## 5. Evidence and retrieval contract

Every generated answer must include: (a) question and selected department/agent, (b) evidence list with document ID, title, source URL or repository path, version/effective date, page/sheet/cell/section, SHA-256, retrieval timestamp, (c) extracted facts, (d) inference clearly labelled, (e) missing/conflicting evidence, (f) confidence/quality flags, (g) recommended human review. No evidence means no substantive conclusion. A source that is draft, superseded, inaccessible or unverified must be labelled as such.

## 6. Workflow lifecycle

`request → identity/purpose check → department routing → input validation → retrieval → model/tool execution → evidence validation → draft → human review → authorized commit (if permitted) → immutable audit event → monitoring`.

Controlled actions must stop at the review boundary. NEO must not independently release batches, disposition materials, approve deviations/CAPA, sign records, determine diagnosis, submit regulatory filings, change source records or send external communications.

## 7. Security and privacy

- Tenant isolation at database, object-store, retrieval and model-context layers; never rely on UI hiding.
- RBAC + ABAC: user, role, department, site, tenant, purpose, record sensitivity and workflow state.
- Encrypt in transit and at rest; local key management and recovery; secrets never in source or browser storage.
- Append-only audit events with actor, timestamp, object, action, reason, before/after hashes, model/prompt version and approval identity.
- Defend against prompt injection, malicious files/macros, parser exploits, zip bombs, path traversal, data exfiltration and cross-tenant retrieval.
- No remote telemetry or CDN dependency in strict offline mode. Network egress allow-list and offline verification test required.
- Patient/employee data minimization, de-identification, retention schedules, consent/DUA and access review.

## 8. Reliability and quality gates

P0 release gates: working local inference; PDF/DOCX/XLSX/CSV and image/audio pipelines as declared; hybrid retrieval with exact anchors; backend authorization; tenant isolation; local STT/TTS; end-to-end website integration; backup/restore; signed dependency/model manifest; prompt-injection and negative-access tests. P1: all 57 agents implemented and evaluated, source refresh/update process, connectors, audit export, monitoring. P2: intended-use validation, IQ/OQ/PQ (or applicable equivalent), operational SOPs, disaster recovery and production security review.

A department or agent is **not usable** merely because its name appears in the registry. It is usable only when its typed workflow, permissions, source packs, error states, evaluations and acceptance tests pass.

## 9. Deployment modes

- **Offline single-user:** loopback API, local database, local model and local speech/vision packages; no external network dependency.
- **Online controlled:** authenticated server, approved model gateway and licensed source connectors; data-egress policy visible and enforced.
- **Hybrid:** local processing by default; explicit per-task escalation to an approved remote model only for allowed data classes.
- **Enterprise:** isolated tenant deployments, SSO, managed keys, backups, audit export, approved connectors and validated configuration.

## 10. Baseline reality

The inherited package currently provides a multi-page UI, a 15-department/57-agent registry, a local SQLite keyword evidence index, synthetic demonstration records and an optional Ollama adapter. It does **not** currently bundle a production LLM, speech weights, image model, full document parsers, enterprise identity, validated workflows or live system connectors. This blueprint defines the target; those components must be implemented and tested before the product can be described as fully multimodal or production-ready.
