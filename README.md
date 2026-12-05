# NEO Full Website Deployment 2026

## Included website
- Home
- Platform
- Solutions
- Workspace
- Company / About NEO
- Careers
- Contact
- Trust & Controls
- Original NEO visual identity
- Responsive layout
- Dynamic AI Color theme switcher
- QMS / Compliance workflow
- Audit Command Center concept
- Department-wise QMS sections
- Deviation / CAPA / change-control evidence flow
- Human approval / digital authorization concept
- Continuous Improvement continuous-improvement section
- Pharma-first / non-pharma expansion positioning

## Contact details used
- Organization: NEO Private Limited
- Directory / contact: Mr. Nilesh Devkar
- Email: metaneo0256@gmail.com
- Mobile: +918898182631
- Address: Mumbai, Maharashtra, India

## How to open
Double-click `index.html` to view locally.

## How to deploy
Upload the full folder to a static-hosting service such as:
- Netlify
- Vercel
- GitHub Pages
- Cloudflare Pages
- Your own web server

## Important product note
This is a front-end website and product UX foundation. The NEO concepts shown are not a validated pharmaceutical QMS, electronic-signature system, or production AI service. Real deployment requires backend engineering, authentication, role-based access, data connectors, audit trails, security, testing/validation, data-integrity controls and applicable regulatory assessment.

## Originality
The visual language is created specifically for NEO. No third-party AI chatbot interface or third-party logos are used.


## New authenticated experience
- Email verification screen
- Forgot-password flow
- Reset-password prototype
- NEO Agent interface inside the authenticated workspace
- Quick prompts for QMS, audit, SOP, deviation and CAPA use cases
- Evidence cards and human-approval guardrail
- No autonomous external communication
- Department and workflow links from the agent environment

### Important about email
This package is a static website demo. It cannot genuinely send email without a server/email provider and credentials. The verification/recovery screens therefore simulate the workflow locally. For production, connect signup/login/recovery to a secure identity provider and transactional email service.


## Latest access-control changes
- Login is now two-step: credentials first, then a login authentication code sent to the registered email flow.
- Password visibility toggle is available on login and audit access screens.
- Audit Command Center uses a separate role-based access gateway.
- Front Room Only and Back Room Only have separate login IDs, passwords and role enforcement.
- Audit Access Administrator can create separate audit-role profiles in the prototype.
- Front Room users cannot open the Back Room workspace.
- Back Room users cannot operate Front Room presentation controls.


## Offline demo knowledge library (added 29 November 2026)
- 200 synthetic clinical-trial workflow scenarios across 50 disease indications and four phases. These are not real clinical trials, trial results or patient reports.
- 120 synthetic quality-event training cases (40 deviation, 40 OOS, 40 OOT). These are not real GMP records or FDA Form 483 observations.
- 15 department starter playbooks mapped to all 15 departments / 57 specialist agents in the offline registry.
- Official-source register and authored summaries linking to FDA, ICH, CDSCO, European Commission and WHO material. Draft consultation content is explicitly marked as draft.
- Corpus files are preloaded into `offline-core/data/neo_local.sqlite3`; the local API exposes `/demo-stats`, `/agents` and `/search`.

The demo library is for software demonstrations and workflow testing only. It is not a validated training set, approved SOP library, legal interpretation, clinical decision system or production GxP record repository. Use current controlled procedures and authorized source records for real work.


## Updated offline runtime (4 December 2026)
- `START_NEO.command` now starts the Python evidence API (127.0.0.1:8765) and Node website (127.0.0.1:8787) together; keep the terminal window open.
- `/api/agent` now searches the pre-indexed local SQLite corpus by default and returns source titles, snippets and SHA-256 identifiers. It does not silently fall back to a cloud model.
- NEO Agent now displays retrieved local evidence instead of only returning generic canned prompts. No-match responses explicitly say when the local library has no supporting evidence.
- Voice UI now supports browser speech input with automatic submission and spoken replies, with language selection for English (India/US), Hindi, Marathi, French, German, Spanish, Arabic and Japanese where the browser/device supports them.
- Browser speech recognition availability and offline behaviour vary. This is not a bundled Whisper/Vosk/Piper speech engine, and no user voice clone is included.
- This is a local demonstration build, not production-ready GxP software.
