# NEO specialist-agent implementation contract

Every specialist agent must have a version-controlled specification. Registry presence alone is not implementation.

## Required fields
- `agent_id`, department, owner, version, lifecycle status and intended user roles.
- Intended use, out-of-scope use and risk classification.
- Typed input schema (required/optional fields, units, allowed values, attachments).
- Typed output schema (draft sections, evidence references, uncertainty, next actions).
- Approved source packs and source priority; jurisdiction, effective dates and supersession rules.
- Retrieval filters and minimum evidence threshold; conflict and no-evidence behavior.
- Model/tool requirements, prompt version, deterministic steps and timeout/retry policy.
- Read/write permissions; human approval point; prohibited actions.
- Audit events, retention and data classification.
- Golden test cases, adversarial cases, evaluation metrics, acceptance thresholds and release owner.

## Standard output envelope
```json
{
  "status": "draft | insufficient_evidence | needs_human_review | blocked",
  "agent_id": "qms.deviation_assistant",
  "task_id": "opaque-task-id",
  "summary": "Draft only; not an approved record",
  "findings": [],
  "evidence": [{"document_id":"...","version":"...","location":"page/section/sheet/cell","sha256":"..."}],
  "uncertainties": [],
  "suggested_next_steps": [],
  "requires_human_approval": true,
  "source_system_changed": false,
  "model_version": "...",
  "prompt_version": "..."
}
```

## Department workflow coverage matrix
| Department | Core workflows to simplify | Key agents from current registry |
|---|---|---|
| QC / Analytical | chromatographic review, OOS/OOT triage, sample/material readiness, stability, instrument readiness | chromatography_review; oos_oot_triage; lab_material_readiness; stability_review; instrument_readiness |
| QA | batch documentation review, GMP document checks, release-readiness evidence, quality risk | batch_record_review; gmp_document_review; release_readiness; quality_risk_assessment |
| QMS | deviation history, investigation support, root-cause options, CAPA effectiveness, change control, complaints | deviation_assistant; root_cause_assistant; capa_effectiveness; change_control_assistant; complaint_triage |
| Manufacturing | batch/process trend, exception triage, yield trends, line clearance evidence | batch_process_monitor; process_exception_triage; yield_trend_review; line_clearance_check |
| R&D / Preclinical | literature mapping, formulation knowledge, analytical methods, experiment summaries | literature_evidence_mapper; formulation_knowledge_assistant; analytical_method_assistant; experiment_summary |
| Regulatory Affairs | intelligence, dossier completeness, commitments, labelling consistency | regulatory_intelligence_local; submission_dossier_checker; commitment_tracker; labeling_consistency_review |
| Clinical Operations | protocol checks, data query support, site document readiness | protocol_document_checker; clinical_data_query_assistant; site_document_readiness |
| Pharmacovigilance | case intake, coding assistance, signal evidence, safety narrative drafts | case_intake_support; meddra_coding_support; signal_evidence_summary; safety_narrative_draft |
| Supply Chain | material availability, supplier risk, inventory exceptions, cold-chain events | material_availability_check; supplier_risk_summary; inventory_exception_triage; cold_chain_deviation_support |
| Audit / Inspection | front-room evidence retrieval, back-room analysis, response drafting, observation tracking | front_room_evidence_finder; back_room_evidence_analyzer; inspection_response_drafter; audit_observation_tracker |
| Engineering | maintenance history, equipment failure trends, spare-part readiness | maintenance_history_summary; equipment_failure_trend; spare_part_readiness |
| Validation | IQ/OQ/PQ evidence, CSV support, periodic review | iq_oq_pq_evidence_checker; csv_validation_assistant; periodic_review_tracker |
| EHS | event triage, risk-control evidence, training compliance | ehs_event_triage; risk_control_evidence_mapper; training_compliance_check |
| Training | training gaps, SOP learning, role competency | training_gap_finder; sop_read_and_understand_tracker; role_competency_matrix |
| Data Integrity | ALCOA+ checks, metadata completeness, document comparison, controlled-copy search | alcoa_plus_review; metadata_completeness_check; document_compare_assistant; controlled_copy_finder |

## Special clinical and early-detection boundary
Clinical-trial and preclinical agents may support protocol feasibility, eligibility criteria extraction, endpoint mapping, safety narrative drafting, cohort/data quality checks, literature evidence mapping and research analysis. Early-disease-detection models are research-only until independently clinically validated for a defined population, intended use, device/software classification and deployment environment. NEO must not diagnose, triage emergencies or recommend treatment autonomously.
