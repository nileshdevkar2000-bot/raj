# NEO governed public data and knowledge-source catalogue

This catalogue is a controlled acquisition plan, not evidence that every source has already been downloaded or that its contents may be used for model training. At ingestion, record source owner, URL, access date, licence/terms, version, jurisdiction, effective date, checksum, permitted use, refresh cadence and review owner.

| Domain | Source / access point | NEO use | Important boundary |
|---|---|---|---|
| GCP / clinical trials | ICH E6(R3), EMA guideline page: https://www.ema.europa.eu/en/scientific-guidelines/ich-e6-good-clinical-practice | GCP obligations, trial quality, sponsor/site workflows | Track effective date; Annex 2 legal effective date 15 Jan 2027 per EMA page |
| Trial registry | ClinicalTrials.gov API and downloads: https://clinicaltrials.gov/data-api | Trial metadata, phase, condition, intervention, status, endpoints | Terms apply; public registry metadata is not participant-level data or proof of efficacy |
| EU trials | EMA CTIS public portal: https://www.ema.europa.eu/en/human-regulatory-overview/research-development/clinical-trials-human-medicines/clinical-trials-information-system-ctis | EU/EEA trial metadata and regulatory lifecycle context | Personal data and commercially confidential information may be withheld |
| FDA public data | openFDA API catalogue: https://open.fda.gov/apis/ | Drug labels, recalls, adverse event reports, enforcement/other datasets | FDA explicitly warns not all data are validated for clinical or production use; FAERS reports do not prove causality |
| FDA standards | FDA Data Standards Catalog: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/data-standards-catalog | Submission data standards and supported formats | Pin dated catalogue versions and relevant product/center applicability |
| Genomics | NIH repository access guide: https://grants.nih.gov/policy-and-compliance/policy-topics/sharing-policies/accessing-data/genomic-data | GEO, SRA, dbSNP and approved genomic research sources | dbGaP individual-level data are controlled; access requires approvals/DUC |
| Controlled genomic data | NIH Data Use Certification: https://grants.nih.gov/policy-and-compliance/policy-topics/sharing-policies/accessing-data/certification-agreement | Permission and use controls | Must follow dataset-specific limitations and institutional obligations |
| EU GMP | European Commission EudraLex Volume 4: https://health.ec.europa.eu/medicinal-products/eudralex/eudralex-volume-4_en | GMP chapter/annex reference library | Check revision, effective date and applicability; not a substitute for local SOP |
| India | CDSCO: https://cdsco.gov.in/ | Indian rules, notices, guidance and clinical-trial materials | Preserve official notice/version; legal applicability requires expert review |
| WHO | WHO publications: https://www.who.int/publications | WHO GMP, quality and public-health reference material | Verify publication version, copyright and intended use |
| Research literature | PubMed / NCBI E-utilities: https://www.ncbi.nlm.nih.gov/books/NBK25501/ | Search metadata and abstracts; literature mapping | Abstract availability and reuse rights differ from full-text rights |

## Data classes
1. **Public regulatory/reference:** may be indexed after terms and version checks; preserve source link and status (final/draft/superseded).
2. **Open research datasets:** ingest only with dataset-specific licence and documentation; maintain train/validation/test splits and provenance.
3. **Controlled-access data:** never scrape or bypass access controls. Obtain institutional approvals, data-use agreements and secure-enclave controls.
4. **Customer/company GxP records:** ingest only with written customer authorization, defined purpose, tenant isolation, retention and security controls. Never pool across customers.
5. **Synthetic demonstration records:** explicitly label `SYNTHETIC — NOT GMP RECORDS / NOT PATIENT DATA`; never mix with real-world evidence or represent as model ground truth.

## Acquisition pipeline
`source registry → terms/access check → scheduled fetch → malware/file validation → immutable raw archive → parser/OCR → metadata + hash → quality review → chunk/embedding/index → retrieval evaluation → approved release → refresh/supersession workflow`.
