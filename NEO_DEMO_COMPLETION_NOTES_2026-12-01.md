# NEO demo enhancement notes — 1 December 2026

## Added in this build
- `departments.html`: searchable department map for all 15 registered departments, showing purpose, typical work, intended users, and links to existing areas.
- Home navigation now exposes the department map.
- Agent composer now has optional browser-native speech input and reply read-aloud controls. Speech recognition availability depends on browser/device support and may use browser-managed services; it is not represented as a bundled, guaranteed-offline speech engine.
- The existing local registry remains the source for the 15-department / 57-agent architecture.

## Verified
- Existing offline-core automated tests: 7 passed before these static UI additions.
- Existing ZIP archive passed `unzip -t` before repackaging.
- The new department page is generated from the checked-in department registry, not a manually invented department count.

## Boundaries still visible to the demo user
- This is an offline-capable prototype and demonstration package, not a validated GxP production system.
- Local LLM weights are not bundled. The optional local-model adapter requires a separately installed and configured local runtime/model.
- Browser speech APIs are not a guaranteed offline voice stack. For reliable offline voice, install and validate local STT/TTS engines and language/voice model packs.
- Production identity, server-enforced multi-user authorization, validated audit trail, electronic signatures, enterprise connectors, backup/restore qualification and formal CSV validation remain release gates.
- Synthetic records must never be treated as real GMP, clinical-trial or patient records.
