# NaN provider

NaN Builders (api.nan.builders) as a Pi Roam model provider thing. One kind,
`gtrabanco.nan-provider.nan`: its models are the shipped catalog cut from the
pi-nan-provider snapshot (one entry per documented model, with measured
limits, thinking-level maps and per-route tool pins), and its two image
models (`flux-2-klein`, `qwen-image-2.1`) ride the same provider.

Every request goes through the defensive chain recycled from
`pi-nan-provider`: the strict OpenAI-compatible payload sanitizer, the
reasoning-only stream guard with its circuit breaker, and the context-overflow
classifier. Requests stream from the session's worker; the key never leaves
the server — `authorize` answers one request's auth in memory, for the request
that asked.
