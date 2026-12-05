# NEO model, multimodal and training plan

## Recommended build sequence

### Stage A — usable evidence assistant
- Keep the current local corpus and registry.
- Add a reliable local model runtime and pin one model build after evaluation.
- Replace keyword-only retrieval with hybrid BM25 + embeddings + reranking; cite exact document anchors.
- Connect existing Agent UI to local `/search`, `/assist` and `/generate` endpoints.
- Add safe upload, parsing, OCR, metadata, hash and source review.

### Stage B — multimodal interaction
- Speech input: offline multilingual STT for English, Hindi and Marathi; detect language but allow user override; show transcript before controlled action.
- Speech output: local TTS with selectable voice packs; voice identity/clone only from a consented, actually available sample and a licensed engine. Do not imply a prior recording has been processed until verified.
- Document vision: OCR + layout/table extraction for scanned PDFs and forms.
- Image support: modality-aware image models for approved research workflows; never make diagnostic claims without validation.
- Audio/video: transcription and timestamped evidence for meetings/training, with consent and retention controls.

### Stage C — agent depth
Implement all 57 agents as workflow packages, not prompt names. Build one acceptance suite per agent, with realistic positive, negative, ambiguous, missing-evidence and adversarial cases. Measure retrieval recall, citation correctness, extraction F1, unsupported-claim rate, task completion, latency and human correction rate.

### Stage D — governed fine-tuning
- Build an approved dataset registry with owner, provenance, licence, purpose, consent/DUA, de-identification, retention and allowed split.
- Remove duplicates and leakage; keep organization/customer datasets tenant-specific.
- Separate training, validation and test sets by patient/site/time as appropriate.
- Fine-tune only after RAG and workflow baselines are measured. Compare against the unmodified base model and retain rollback.
- Do not use patient-level controlled datasets or proprietary GMP records without written authorization and governance.

## Initial evaluation suite
1. Source-grounded Q&A: exact source, version, page/section/cell.
2. Regulatory status: final vs draft vs effective vs future-effective vs superseded.
3. Deviation history: chronology, prior events, CAPA links and gaps from a supplied dataset; no invented history.
4. OOS/OOT: distinguish laboratory investigation hypotheses from confirmed root cause; preserve retest/re-sampling rules from approved SOP only.
5. Clinical trial: protocol criteria, visit schedule, endpoint and safety reporting extraction; no subject-level inference without permission.
6. Preclinical: study design, species/strain, dose, route, endpoints and GLP source evidence; do not fabricate toxicology outcomes.
7. Early disease research: dataset shift, sensitivity/specificity, PPV/NPV by prevalence, calibration, subgroup fairness, external validation and uncertainty.
8. Multimodal: OCR confidence, audio word error rate, language identification, image quality and correct modality handling.
9. Security: prompt injection, cross-tenant retrieval, malicious files, data leakage, unauthorized tool invocation.

## Honest deployment labels
- `Offline evidence search`: available when local service and index are running.
- `Offline AI generation`: available only when the selected local model is installed and inference passes a test.
- `Offline voice`: available only when local STT and TTS engines and their language packs are installed and tested.
- `Multimodal`: only list each modality that has a working model/parser and passing evaluation.
- `Production / GxP validated`: do not use this label until the target configuration has completed approved validation and security review.
