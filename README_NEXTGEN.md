# NEO NextGen Architecture Pack

This package preserves the recovered NEO website and offline demo foundation, and adds the next-generation architecture, governed source acquisition plan, agent implementation contract, multimodal/model strategy and release gates.

## Start with these files
1. `NEO_PLATFORM_ARCHITECTURE_V2.md` — target system architecture and safety boundaries.
2. `DATA_SOURCE_CATALOG.md` + `SOURCE_REGISTER.json` — official/public sources and acquisition controls.
3. `AGENT_IMPLEMENTATION_CONTRACT.md` — how every specialist agent must become genuinely usable.
4. `MODEL_MULTIMODAL_AND_TRAINING_PLAN.md` — offline LLM, RAG, voice, OCR, image and fine-tuning sequence.
5. `RELEASE_GATES_AND_ROADMAP.md` — measurable completion gates.

## Existing runnable foundation
See `offline-core/README.md`. It currently provides local keyword evidence search and an optional Ollama adapter; it does not bundle model weights, STT/TTS engines, vision models or full production security/validation. The 353-document corpus is demo content, mostly synthetic; it is not real company history or patient data.

## Run local foundation
From `offline-core/`:
```bash
python3 -m neo_core.server
```
Then open `http://127.0.0.1:8765/health`.

This architecture pack does not claim that all 15 departments or 57 agents are fully implemented. Use the release gates to verify each capability before presenting it as complete.
