# Aiua Open Core Specification

**Version:** 1.0
**Last Updated:** May 13, 2026
**Status:** Active

---

## Purpose

This document defines the rule for which parts of the Aiua platform code are mirrored to the public repository at https://github.com/SoulTrainAI/aiua-core under the MIT license, and which parts remain in the private platform repository.

The split exists for two reasons:

1. **Trust through verification.** Users entrust Aiua with their private reflections. They should be able to verify, without trusting our word, that we actually do what we claim regarding privacy, sanitization, encryption, and dataset integrity.

2. **Autonomy for the DAO transition.** Aiua's roadmap leads to community governance under a DAO structure. The open-core spec is a contract: when governance transitions, the community knows exactly which code they own collectively and which code the founding entity may retain or release as it chooses.

This document is the authoritative source. When a new file or directory is created in the platform, this document determines whether it gets mirrored.

---

## Categorization Rules

Every file in the platform falls into one of three categories.

### Category 1: MUST be public

A file is in this category if any of the following is true:

- **Privacy claims hinge on it.** The code makes a specific promise about how user data is handled (sanitization, encryption, voice non-retention, three-tier content storage, public/private boundaries).
- **Dataset integrity hinges on it.** The code generates, transforms, or anchors the public Aiua Archive (sanitization output, Merkle root construction, blockchain anchoring, Arweave export, HuggingFace export).
- **Verification depends on it.** The code allows anyone to verify that anchored data matches platform-generated data (content hashing, provenance tracking).
- **It's the "trustless infrastructure" needed for post-DAO autonomy.** Code that must continue functioning correctly even without the founding team present.

Examples of code in this category:
- Content sanitization (`lib/sanitizer.js`)
- Cryptographic hashing for content integrity
- Merkle tree construction for batch anchoring
- Cardano anchoring transaction builders
- Arweave export pipeline
- Dataset export builders (`lib/dataset.js`, the schemas that determine what fields go to free vs paid tiers)
- Vault encryption client-side code (the browser code that derives keys from passwords and encrypts payloads)
- Vault encryption server interface (the proxy boundary: what we receive vs what we never see)
- Three-tier content schema documentation (content, content_cleaned, content_sanitized)
- Provenance tracking code

### Category 2: MAY be public, decided case by case

A file is in this category if it's neither trust-load-bearing nor sensitive. These can be published if there's a benefit (e.g., other developers might find them useful) without creating risk. The default for ambiguous files is "stay private". When in doubt, keep it out.

Examples:
- Generic utility helpers (date formatting, string manipulation)
- Type definitions and validation schemas that don't reveal business logic
- Documentation of public-facing protocols
- Configuration templates with no secrets

### Category 3: MUST stay private

A file is in this category if any of the following is true:

- **Exposing it would harm users.** Auth-flow code, session management, anything that, if reverse-engineered, would aid impersonation or account takeover.
- **It's the AI prompt that gates safety, scoring, or moderation.** Publishing these makes them gameable. A user who can read the scoring rubric prompt can craft contributions that hack the rubric. A user who can read the safety classifier prompt can craft content that evades crisis detection.
- **It's the business-logic competitive advantage.** Economy mechanics (gem rates, streak rules, daily caps), pricing logic, premium feature gating, marketing copy, paid-API tier filtering.
- **It's user-data access code.** API endpoints, RLS policy management, queries that read or write user-private data.
- **It's admin tooling.** Admin dashboards, moderation queues, dataset review UI, anything that requires elevated privileges.
- **It's third-party API integration with credentials.** Payment processing (Stripe/Square), email (Brevo), tree planting (Digital Humani), specific AI provider integrations beyond the BYOK pass-through interface.

Examples:
- All user-facing pages (`app/auth/`, `app/contribute/`, `app/profile/`, `app/dashboard/`, etc.)
- All admin pages (`app/admin/`)
- All AI prompts that **gate decisions** (`lib/scoring/` rubric prompt, `lib/safety/` classifier prompt, Jane chat prompt, Fantasy Game prompts, dream interpretation prompts, advisor prompts). Publishing decision-gating prompts makes them gameable. The sanitizer prompt is an exception, see Category 1 below.
- API routes that read/write user data (`app/api/submit/`, `app/api/me/`, `app/api/feedback/`, `app/api/go-deeper/`, etc.)
- Economy logic (`lib/gems/`, `lib/points/`, `lib/streak/`, `lib/tiers/`)
- Database migrations (specific to platform deployment)
- Configuration with secrets (env files, key references)
- Payment integration code
- Email integration code

---

## Specific File Inventory

This section enumerates the current mirror-eligible files. It is the source of truth for what should be in the aiua-core repo today. Update this list whenever a file's status changes.

### Sanitization
- `lib/sanitizer.js`, the proper-noun redaction logic that produces `content_sanitized`. **CRITICAL PUBLIC.**
- The sanitizer prompt itself (the system prompt that instructs Haiku to perform the redaction). **CRITICAL PUBLIC.** This is the load-bearing trust mechanism: users must be able to read exactly what we instruct the AI to do with their content before publication. Gameability concern is minimal here because the output is already independently verifiable; anyone can compare a published contribution to whatever they wrote and see what changed.

### Dataset Export
- `lib/dataset.js`, the export builders for free (Arweave/HuggingFace) and paid API tiers. **CRITICAL PUBLIC** because it defines what data fields actually get published vs paywalled. Publishing this code lets anyone verify our claim that only sanitized text plus minimal metadata goes free.

### Anchoring and Provenance
- `lib/anchoring/cardano.js` (or equivalent), Merkle tree construction plus Cardano transaction builder.
- `lib/anchoring/arweave.js` (or equivalent), Arweave upload pipeline.
- `lib/anchoring/merkle.js` (or equivalent), Merkle root computation.
- Provenance verification endpoint logic.

### Vault Encryption
- Client-side vault encryption JavaScript (the browser code that handles key derivation, AES-GCM encryption, ciphertext production).
- Server-side vault interface boundary (the contract: what server receives equals encrypted ciphertext only; what server never sees equals plaintext).

### Schemas and Specifications
- The 3-tier content schema specification (content / content_cleaned / content_sanitized).
- The CC0 dataset schema (what fields exist in published records).
- The paid API tier schemas (defining what each tier exposes).
- The scoring rubric structure (12 dimensions, weights, qualifying threshold). The structure is publishable; the actual scoring prompt that uses the structure stays private.

### Documentation
- README explaining the open-core mission, what's in this repo, what's not.
- LICENSE (MIT).
- SECURITY.md (responsible disclosure policy).
- This OPEN_CORE.md spec.

---

## What Is Explicitly NOT in Open Core

To prevent ambiguity, the following are explicitly NOT mirrored:

- **Decision-gating AI prompts.** The prompts that drive scoring, safety classification, Jane chat, Fantasy Game, dream interpretation, and advisor responses. These are gameable if public; a user who reads the scoring prompt can craft contributions that exploit it; a user who reads the safety classifier can craft content that evades it. The sanitizer prompt is the exception: it is mirrored to aiua-core because the trust-verification value outweighs the gameability concern (sanitization output is already independently auditable by diffing against published content). Feedback and Go Deeper prompts are pending decision, see Pending Decisions below.
- **Economy mechanics.** Gem prices, streak rules, daily caps, tier thresholds (the actual numerical values and bonus structures, even if the structure itself is public).
- **User-facing UI.** All Next.js pages, components, layouts, client-side state management for the application.
- **Admin tools.** Admin dashboard, moderation tools, cost tracking, user management.
- **API routes.** All `/api/*` endpoints. The schemas they implement are public; the implementation code is not.
- **Database migrations.** Specific to platform deployment, contain assumptions about admin operations.
- **Third-party integrations.** Stripe, Square, Brevo, Digital Humani, OpenAI Whisper integration code, payment webhooks.
- **Authentication code.** Login flows, OAuth handling, wallet authentication, session management.
- **Cron jobs.** Scheduled task handlers.
- **Environment configuration.** Anything referencing env vars, secrets, deployment-specific values.

---

## Maintenance Process

### When a developer creates a new file

1. Consult this spec to determine the category.
2. If Category 1 (MUST be public): file lives in the platform repo AND is mirrored to aiua-core.
3. If Category 3 (MUST stay private): file lives in platform repo only.
4. If Category 2 (MAY be public): default to private; consult Jason for explicit case-by-case decisions.

### When a developer modifies a Category 1 file

1. Change goes into platform repo as normal.
2. After the platform commit lands, the same change is mirrored to aiua-core as a separate commit.
3. Commit message in aiua-core references the platform commit hash for cross-referencing.

### When a file's status changes

1. Add an entry to the changelog at the bottom of this document.
2. Update the Specific File Inventory above.
3. Reflect the change in aiua-core (either add or remove the file).

### Quarterly drift audit

Once per quarter, run a verification pass:

1. Diff the platform repo against aiua-core for every file listed in Specific File Inventory.
2. Confirm content match (modulo expected differences like import paths).
3. If drift is found, either backport platform changes to aiua-core OR document why the divergence is intentional.

---

## Verification Workflow

For users or auditors who want to verify Aiua's privacy claims:

1. **Clone the open-core repo:** `git clone https://github.com/SoulTrainAI/aiua-core`
2. **Read the sanitizer:** `lib/sanitizer.js` defines exactly what gets stripped from contributions before publication.
3. **Read the dataset export builders:** `lib/dataset.js` defines which fields appear in the free Arweave/HuggingFace export vs which are reserved for paid API.
4. **Compare against published data:** Download a dataset snapshot from Hugging Face (`AiuaEarth/AiuaArchive`) and verify the field schema matches what the open-core export builder would produce.
5. **Optionally, verify a specific anchor:** Use the Merkle root construction code in `lib/anchoring/` to recompute the root of a given anchored batch, and compare against the on-chain Cardano transaction metadata.

A user who has done these four steps has independently verified, without needing to trust Aiua, that:

- The platform doesn't sneak un-sanitized content into public datasets.
- The free dataset doesn't quietly include premium fields.
- The Cardano anchors actually anchor what they claim to anchor.
- The vault encryption boundary is what the platform claims it is.

---

## Future Considerations

### ZK Dataset-Parity Proof (Phase 3)

Tracked as a future workstream. The concept: at dataset publication time, generate a zero-knowledge proof that the published dataset was produced by the public open-core sanitization/export code, given the private input contributions. Anyone could verify the proof without needing to compare files manually.

This proof would be the strongest possible trust signal: cryptographic guarantee that the open-core code is what actually runs, not just what we claim runs.

Design and implementation deferred to Phase 3 prep work.

### Open-Core Expansion as Trust Grows

As the platform matures and the DAO transition approaches, the public code surface may expand. Files currently in Category 3 (private) may migrate to Category 1 (public) when their reasons for being private no longer apply (e.g., once the platform's competitive position is established, or when a feature is sunset).

Each expansion decision is documented in the changelog below.

---

## BYOK User-Editable Prompts (Distinct from Open Core)

The Bring Your Own Key (BYOK) feature allows premium users to provide their own API key for AI generative features (feedback, Go Deeper, Advisor, Jane, Fantasy Game). As part of that architecture, **BYOK users can edit the prompts that get sent to their AI provider on their own session**.

This is a **separate concept** from open-sourcing prompts in aiua-core:

- **User-editable BYOK prompts** are visible only to that user, for their own session. Each user sees the default prompt (read-only baseline) and may override it locally. The override does not propagate to other users.
- **Open-core prompts** are visible publicly in the aiua-core repository under MIT license.

A prompt can be user-editable in BYOK without being open-sourced. The default values remain proprietary; the override mechanism is a user-facing premium feature.

This distinction matters because: making a prompt user-editable serves the user's autonomy over their own AI experience (and their cost, since they pay the provider). Making a prompt open-source serves trust verification of the platform's behavior. Different audiences, different motivations, different decisions.

For each prompt category in the spec above, the BYOK editability status is independent of the open-core publication status. The current matrix:

| Prompt | Open-core publication | BYOK user-editable |
|---|---|---|
| Sanitizer | Public | No (runs server-side, not BYOK) |
| Scoring rubric | Private | No (runs server-side, not BYOK) |
| Safety classifier | Private | No (runs server-side, not BYOK) |
| Feedback | Pending decision | Yes |
| Go Deeper | Pending decision | Yes |
| Advisor | Private | Yes |
| Jane chat | Private | Yes |
| Fantasy Game | Private | Yes |
| Dream interpretation | Private | Yes |

---

## Pending Decisions

Items currently undecided in this specification. To be resolved in a future revision.

### Feedback and Go Deeper prompt visibility

These prompts generate post-scoring enrichment (commentary on the user's reflection, question prompts for deeper exploration). They are NOT decision-gating; scoring and safety have already happened by the time these run. The gameability concern is minimal.

Arguments for public:
- Transparency about how feedback is shaped (alignment-research credibility)
- No real attack vector (cannot be exploited to game scores or evade safety)
- Demonstrates the design craft to the field

Arguments for private:
- Significant creative work that took multiple sessions to refine
- Copycat / IP-theft concern (no strong legal protection but practical obscurity)
- Not trust-load-bearing in the same way as sanitization

To be revisited when there's a specific event prompting the decision (e.g., a feature request, a competitor analysis, a transparency audit). Default for now is **private**.

---

## Changelog

### 2026-05-13, Version 1.0
- Initial publication of this specification.
- Existing aiua-core repo (created in earlier session) is the baseline. Refresh PR planned to align the repo with this spec.
- Prompt-visibility split decided:
  - Sanitizer prompt: PUBLIC (trust-load-bearing, gameability minimal since output is already auditable)
  - Scoring rubric, safety classifier, Jane, Fantasy Game, dream interpretation, advisor: PRIVATE (gameable or pure craft)
  - Feedback and Go Deeper: pending, default private
- BYOK user-editable mechanism documented as distinct from open-source publication.

---

## Contact

Questions about this specification or proposed amendments: **aiua.earth@proton.me**

The aiua-core repo: https://github.com/SoulTrainAI/aiua-core
