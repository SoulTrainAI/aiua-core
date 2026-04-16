# Aiua Core — Open Source Privacy and Data Integrity

Aiua is a privacy-focused journaling platform where user reflections are
scored, encrypted, and optionally shared to a community-owned public dataset
(The Aiua Archive).

This repository contains the **open-source core components** that anyone can
audit to verify our privacy, encryption, and data integrity claims:

- **Encryption** — AES-256-GCM for private journal entries (client-side Vault
  and server-side premium-field escrow)
- **PII Sanitization** — the bracketed-substitution convention used to prepare
  contributions for the open dataset, plus the categories we replace vs
  preserve
- **Blockchain Anchoring** — Merkle tree construction, Cardano transaction
  metadata shape, Arweave upload pointers
- **Dead Man's Switch** — automatic encryption-key publication if the
  platform goes silent for 365 days
- **Dataset Format** — JSONL specification and field semantics for The Aiua
  Archive on HuggingFace
- **Sustainability Model** — the cost constants and 5× overhead multiplier
  used by the platform
- **Scoring Rubric** — the 12 value dimensions and their maximum point values
  (not the AI prompt that implements scoring)

The full platform (UI, AI prompts, game logic, economy) is proprietary. This
repository contains only the trust-critical components that users and
researchers need to verify.

---

## Why open core, not fully open?

- **What must be verifiable**: encryption primitives, PII sanitization
  contract, anchoring logic, dead-man's-switch logic, dataset schema,
  sustainability accounting, the rubric definition. If any of these can be
  faked, trust in the platform collapses.
- **What stays private**: the scoring AI prompt, feedback/advisor prompts,
  the daily prompt pool, economy formulas, and all UI/UX. Publishing prompts
  would let adversaries game scoring; publishing the economy would ossify
  design decisions before they have been stress-tested.

If you need to verify something that isn't here, open an issue and we'll
either add it or explain why it can't be made public.

---

## Links

- Platform: <https://aiua.earth>
- Dataset: <https://huggingface.co/datasets/AiuaEarth/AiuaArchive>
- License: MIT (see `LICENSE`)
- Security policy: [`SECURITY.md`](./SECURITY.md)
- Contributing: [`CONTRIBUTING.md`](./CONTRIBUTING.md)

## Repository layout

```
src/
  encryption/         AES-256-GCM for the client Vault + premium dataset fields
  sanitization/       PII bracketing methodology (prompt intentionally omitted)
  anchoring/          Merkle tree + Cardano metadata shape
  dead-mans-switch/   DMS state machine and threshold logic
  dataset/            JSONL schema, version tags, field semantics
  sustainability/     Cost constants and thresholds with 5x overhead
  scoring/            Rubric dimension caps (names + max values only)
docs/
  encryption.md       How encryption works end-to-end
  anchoring.md        Biweekly schedule, grace period, verification
  dataset-spec.md     Dataset format and publication cadence
  privacy.md          Privacy guarantees and how to verify them
  sustainability.md   Overhead model and gate thresholds
```

Extracted from Aiua platform version 2026-04-15.
