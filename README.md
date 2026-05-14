# Aiua Core: Open Source Privacy and Data Integrity

Aiua is a privacy-focused journaling platform where user reflections are
scored, encrypted, and optionally shared to a community-owned public dataset
(The Aiua Archive).

This repository contains the **open-source core components** that anyone can
audit to verify our privacy, encryption, and data integrity claims:

- **Encryption.** AES-256-GCM for private journal entries (client-side Vault
  and server-side premium-field escrow).
- **PII Sanitization, including the system prompt.** The bracketed-substitution
  convention used to prepare contributions for the open dataset, the
  categories we replace vs preserve, and the verbatim Anthropic system prompt
  that performs the redaction.
- **Blockchain Anchoring.** Merkle tree construction, Cardano transaction
  metadata shape and submission code, Arweave upload pipeline.
- **Dead Man's Switch.** Automatic encryption-key publication if the
  platform goes silent for 365 days.
- **Dataset Format.** JSONL specification and field semantics for The Aiua
  Archive on Hugging Face.
- **Sustainability Model.** The cost constants used by the platform.
- **Scoring Rubric.** The 12 value dimensions and their maximum point values
  (the AI prompt that implements scoring stays private).

The full platform (UI, decision-gating AI prompts, game logic, economy) is
proprietary. This repository contains only the trust-critical components that
users and researchers need to verify.

The authoritative specification for what is mirrored and why lives in
[`OPEN_CORE.md`](./OPEN_CORE.md).

---

## Why open core, not fully open?

- **What must be verifiable.** Encryption primitives, the PII sanitizer
  including its prompt, anchoring logic, dead-man's-switch logic, dataset
  schema, sustainability accounting, the rubric definition. If any of these
  can be faked, trust in the platform collapses.
- **What stays private.** The decision-gating AI prompts (scoring rubric
  prompt, safety classifier, advisor, Jane chat, Fantasy Game, dream
  interpretation), the daily prompt pool, economy formulas, and all UI/UX.
  Publishing decision-gating prompts would let adversaries game scoring or
  evade safety classification; publishing the economy would ossify design
  decisions before they have been stress-tested.

The sanitizer prompt is the one prompt that is public. Its output is
already independently verifiable: anyone with access to both the original
text and the published sanitized text can diff them and see exactly what
was changed. Publishing the prompt itself adds transparency without
opening a real attack vector, because users can already see whether the
sanitizer did its job.

If you need to verify something that isn't here, open an issue and we will
either add it or explain why it cannot be made public.

---

## Links

- Platform: <https://aiua.earth>
- Dataset: <https://huggingface.co/datasets/AiuaEarth/AiuaArchive>
- Open-core spec: [`OPEN_CORE.md`](./OPEN_CORE.md)
- License: MIT (see [`LICENSE`](./LICENSE))
- Security policy: [`SECURITY.md`](./SECURITY.md)
- Contributing: [`CONTRIBUTING.md`](./CONTRIBUTING.md)

## Repository layout

```
OPEN_CORE.md              Authoritative spec: what is mirrored and why
src/
  encryption/             AES-256-GCM for the client Vault and premium dataset fields
  sanitization/           PII bracketing methodology AND the verbatim system prompt
  anchoring/              Merkle tree, Cardano transaction submission, Arweave upload
  dead-mans-switch/       DMS state machine and threshold logic
  dataset/                JSONL schema, version tags, field semantics
  sustainability/         Cost constants
  scoring/                Rubric dimension caps (structure only, scoring prompt private)
docs/
  encryption.md           How encryption works end-to-end
  anchoring.md            Biweekly schedule, grace period, verification
  dataset-spec.md         Dataset format and publication cadence
  privacy.md              Privacy guarantees and how to verify them
  sustainability.md       Cost model
```

Copyright (c) 2026 Aiua LLC, a Wyoming limited liability company.

Last refreshed: May 13, 2026 (synced with platform commit at refresh time).
