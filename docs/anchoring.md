# Blockchain Anchoring

Every two weeks the platform anchors a SHA-256 Merkle root of the
current dataset to Cardano mainnet and uploads the corresponding
JSONL snapshot to Arweave. Anyone can independently verify that a
published contribution is part of the anchored dataset.

## Schedule

- **Anchor days**: the **1st** and **15th** of every month.
- **Grace period**: a contribution must be at least **7 days old** to
  be included in that day's anchor. This gives contributors a
  deletion window.
- **Missed days**: if the 1st or 15th lands on a day with no
  eligible contributions, the anchor is skipped and the next one
  rolls the backlog in.

## Build steps

1. Collect all contributions where:
   - `total_score >= 50` (qualifying threshold)
   - `status = 'published'` and `is_published = true`
   - `excluded_from_dataset = false`
   - `created_at <= now - 7 days` (grace period passed)
   - `merkle_week` is null (not yet anchored)

2. For each row, compute `content_hash_sanitized` and verify the
   stored value matches. If a sanitization is still pending, retry
   up to the batch limit before anchoring.

3. Sort by `created_at` ascending.

4. Build a Merkle tree over the sanitized hashes:

   ```js
   import { buildMerkleRoot } from 'aiua-core/src/anchoring/merkle.js';
   const root = buildMerkleRoot(rowsHashes);
   ```

5. Submit a Cardano mainnet transaction with metadata label `1984`
   carrying `{ app: 'Aiua', type: 'dataset-anchor', merkle_root,
   week_ending, count, timestamp }`. See
   [`src/anchoring/cardano-metadata.js`](../src/anchoring/cardano-metadata.js).

6. Upload the full JSONL for the week to Arweave. Record both the
   Cardano transaction hash and the Arweave transaction id on each
   included row (`cardano_tx`, `arweave_tx`, `merkle_week`).

7. Update the Dead Man's Switch's `last_successful_anchor` timestamp.

## How to verify an anchor

1. Look up any contribution's `cardano_tx` in a Cardano explorer
   (Cardanoscan, Pool.pm, CExplorer). Confirm it carries metadata
   label `1984` with `merkle_root` set.
2. Download the JSONL for the anchor week from Arweave using the
   `arweave_tx` id.
3. Recompute the sanitized hash of every row (`sha256(content_sanitized)`).
4. Sort the rows by `created_at` ascending, run
   `buildMerkleRoot` over the resulting hash array, and confirm it
   equals the `merkle_root` in the Cardano transaction.

If anything doesn't match, the platform has either made an error or
is misrepresenting the dataset. Open a security issue (see
`SECURITY.md`).

## Why biweekly instead of real-time

Real-time anchoring would make the grace period impossible — a user
couldn't remove content after submission without already-anchored
rows becoming orphan references. Two weeks is long enough to batch
many contributions into one transaction (keeping Cardano costs
negligible, ~0.2 ADA per anchor), and short enough that the maximum
delay between share and anchor is under a month.

## Why Cardano and Arweave specifically

- **Cardano** is the integrity layer. Proof-of-stake makes the
  anchor carbon-efficient, and transaction metadata is cheap and
  permanent. Metadata label `1984` is a deliberate Orwell reference.
- **Arweave** is the durability layer. Datasets are stored once and
  remain available indefinitely via the Arweave network's permanent
  storage model.

If either chain fails permanently, the other still provides enough
signal to reconstruct and verify the dataset.
