# Dataset Specification

The Aiua Archive is published as a CC0 JSONL dataset on HuggingFace.
Every qualifying contribution (score ≥ 50, shared to the Archive) is
included.

## Download

<https://huggingface.co/datasets/AiuaEarth/AiuaArchive>

```python
from datasets import load_dataset
ds = load_dataset('AiuaEarth/AiuaArchive')
```

The dataset has one split per anchor week (`2026-04-01`, `2026-04-15`,
etc.), each a JSONL file. Full weekly bundles are also stored on
Arweave for durability (see `docs/anchoring.md`).

## Versioning

`DATASET_VERSION = '3.0.0'` — this is the 100-point rubric with
dimension caps `8/8/8/8/8 | 6/6 | 6/6/4 | 16/16` and a qualifying
threshold of 50.

Breaking rubric changes bump the major version. Column additions
that preserve existing semantics bump the minor version.

## Field categories

- **Free fields**: published in the clear. See
  [`src/dataset/schema.js`](../src/dataset/schema.js) →
  `FREE_FIELDS`.
- **Premium fields**: AES-256-GCM encrypted with the platform's
  `DATASET_MASTER_KEY`. Published as a single envelope under the
  `premium` key in the JSONL. Decryptable by credentialed research
  partners or anyone after the Dead Man's Switch fires. See
  [`src/dataset/schema.js`](../src/dataset/schema.js) →
  `PREMIUM_FIELDS` and
  [`src/encryption/dataset-encryption.js`](../src/encryption/dataset-encryption.js).
- **Never published**: auth tokens, email, IP, device fingerprint,
  voice audio. These never leave the platform's private database.

## Row shape example (free fields only)

```json
{
  "id": "7c5a1b8e-...",
  "contributor_hash": "sha256:...",
  "created_at": "2026-04-02T19:31:40Z",
  "epoch": "private_beta",

  "prompt_text": "What is something you used to believe but no longer do?",
  "content_sanitized": "I used to think that ... [my brother] ... [a small town]",
  "content_hash": "sha256:...",
  "content_hash_sanitized": "sha256:...",
  "sanitization_changed": true,
  "sanitization_bracket_count": 2,

  "score_life": 7, "score_liberty": 5, "score_kinship": 8,
  "score_ecology": 3, "score_legacy": 6, "score_truth": 6,
  "score_justice": 4, "score_wisdom": 5, "score_perspective": 6,
  "score_humility": 3, "score_authenticity": 14, "score_depth": 12,
  "total_score": 79,
  "score_tier": "strong",

  "voice_used": false,
  "word_count": 187,
  "time_on_page_seconds": 412,
  "edit_count": 19,
  "provenance_state": "anchored",

  "merkle_week": "2026-04-15",
  "cardano_tx": "a3f5...",
  "arweave_tx": "kJ9x..."
}
```

## Reproducing the total score

The platform guarantees `total_score` equals the sum of the twelve
per-dimension scores. The rubric definition in
[`src/scoring/rubric.js`](../src/scoring/rubric.js) includes a
`computeTotal(row)` helper for verification:

```js
import { computeTotal } from 'aiua-core/src/scoring/rubric.js';
for (const row of jsonlRows) {
  const expected = computeTotal(row);
  if (expected !== row.total_score) throw new Error('total_score drift: ' + row.id);
}
```

Any row where the total doesn't match is a platform bug and should be
reported via `SECURITY.md`.

## Publication cadence

- **Realtime**: new qualifying contributions are stored immediately
  in the platform's private database.
- **Biweekly**: the 1st and 15th, the anchor cron publishes the past
  two weeks' worth of qualifying rows (minus the 7-day grace period)
  to HuggingFace and Arweave, and anchors the Merkle root on Cardano.
- **Emergency**: if the Dead Man's Switch fires, the master key is
  published immediately, which doesn't change the JSONL but makes
  every `premium` envelope decryptable.
