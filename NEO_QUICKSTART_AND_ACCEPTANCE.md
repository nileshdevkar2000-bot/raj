# NEO Offline Demo — Quick Start & Acceptance

Build date: 4 December 2026

## Start on macOS
1. Extract the ZIP fully; do not run it from inside the ZIP preview.
2. Install Python 3.10+ and Node.js 18+ if not already installed.
3. Open the extracted `NEO_Offline_Development_Package` folder.
4. Control-click `START_NEO.command` → Open. Keep the Terminal window open.
5. Open `http://127.0.0.1:8787` in a browser. Use a current Chrome build for the best chance of browser speech-recognition support.
6. Sign in using the demo login flow already present in the website. This is a local UI demonstration, not production identity management.

The launcher starts two loopback-only services:
- Website: `127.0.0.1:8787`
- Offline evidence API: `127.0.0.1:8765`

Closing the Terminal window stops both services. The services do not expose a public network listener.

## What now works in this build
- The website and local Python evidence service start together from one launcher.
- NEO Agent sends a query to the local API by default; the API searches the pre-indexed SQLite knowledge library and returns matching document titles, snippets, paths, scores and hashes.
- If no local evidence matches, NEO explicitly says it has no supporting local evidence rather than inventing an answer.
- The indexed demonstration corpus reports 353 documents: 200 synthetic clinical-trial workflow scenarios, 120 synthetic quality cases, 15 department playbooks and regulatory/public-source reference material.
- The agent interface has a language selector and browser speech input/output hooks. Recognized speech is submitted automatically; replies are spoken when device/browser speech synthesis is available.
- The existing website pages, department playbooks and agent registry are retained.

## Voice limitations — read before demo
This package does **not** include bundled offline speech-recognition model weights, a local neural TTS model, a real-time full-duplex voice engine, or a clone of the user's voice. Browser speech recognition support varies and may use a browser/vendor service; it is not guaranteed to work offline. The speech output uses voices exposed by the operating system/browser. Language options appear in the UI, but actual availability and pronunciation depend on installed browser/device voices. For a reliable private offline voice product, a separately selected and licensed STT/TTS engine and model files must be integrated and tested on the target Mac.

## Data limitations
- The 200 clinical entries and 120 quality cases are synthetic examples, not actual patient records, clinical trial results, GMP records, deviations, OOS/OOT investigations or FDA Form 483 observations.
- The public-source documents are a curated starter library and source register, not a complete regulatory library. Verify current effective versions and site applicability.
- The current local assistant performs evidence retrieval and displays excerpts. It does not fine-tune/train a foundation model. The optional Ollama adapter is separate and requires a locally installed model.

## Verification performed for this package
- Python core unit tests: 7/7 passed.
- JavaScript syntax checks: Node checks passed for `server/server.js`, `assets/agent.js` and `assets/voice-ui.js`.
- Integration smoke test: local health endpoint returned `ok`; website `/api/agent` returned evidence from the local SQLite library; demo stats reported 353 indexed documents.
- ZIP integrity test: run by the packaging process after archive creation.

## Not production-ready
This is an improved, runnable offline demo, not a validated enterprise GxP/QMS platform. Before regulated use it still requires real identity and RBAC, tenant isolation, controlled document lifecycle, immutable audit trail, validated parsers, electronic signatures where applicable, cybersecurity review, backup/restore qualification, IQ/OQ/PQ or equivalent validation, SOPs, training, model risk assessment and formal approval. Do not use synthetic examples for real product, batch, patient or regulatory decisions.
