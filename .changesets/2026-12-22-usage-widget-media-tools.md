---
type: feature
---

# 2026-12-22 usage-widget-media-tools

- The kind's Settings face: a usage widget (credits, tokens in/cache share/out, requests) fed by `GET /v1/usage` with the stored key, and a Manage **Refresh** (`refreshUsage({ days })`) writing the snapshot per provider thing.
- The kind's acting half: `pi__nan__nan__transcribe` (an audio file of the session's machine, its text via Whisper) and `pi__nan__nan__speak` (text spoken by Kokoro into a file of the session's uploads), behind the kind's `audio` tick; audio rides the call as bytes, the key never leaves the server.
- Typed image models (`flux-2-klein`, `qwen-image-2.1`) are listed beside the chat models and ride `generate_images` through the provider's own code (`generateImages` wired to the shared defense chain); preview is the transcript card, as the model tools'.
- The make form (address + key via the kind's own flow) and the Settings part (`web.tsx`), the kind registered as configuration with the interface's heading.
