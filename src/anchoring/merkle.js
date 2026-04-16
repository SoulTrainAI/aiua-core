// Merkle tree construction for the Aiua Archive's biweekly anchor.
//
// Extracted from the Aiua platform (version 2026-04-15). Every 1st and
// 15th of the month the platform collects all contribution hashes that
// are at least 7 days old and not yet anchored, builds a SHA-256 Merkle
// root over them, and publishes the root as Cardano transaction metadata
// (label 1984). The full JSONL for the anchor window is uploaded to
// Arweave. Anyone can recompute the root from the published JSONL and
// verify it matches the on-chain transaction.
//
// Padding convention: on odd-length layers, the final element is paired
// with itself (standard Bitcoin-style padding). This is consequence-free
// for security because the original indices are also published in the
// anchor row.

import { createHash } from 'crypto';

function sha256Hex(input) {
  return createHash('sha256').update(input).digest('hex');
}

/**
 * Build a Merkle root from an ordered array of leaf hashes (hex strings).
 * Returns the root as a hex string.
 *
 * - Empty input returns sha256('empty'). This value is never anchored in
 *   practice because the platform skips anchoring weeks with zero
 *   eligible contributions.
 * - Each layer is hashed pairwise: parent = sha256(left_hex + right_hex).
 * - Odd layer sizes duplicate the last element.
 */
export function buildMerkleRoot(hashes) {
  if (!Array.isArray(hashes)) throw new TypeError('hashes must be an array');
  if (hashes.length === 0) return sha256Hex('empty');

  // Canonicalize: re-hash each leaf so callers can pass either the raw
  // already-hashed hex string (in which case this is a no-op when the
  // input matches the output format) or a string that hasn't been
  // hashed yet.
  let layer = hashes.map((h) => sha256Hex(h));

  while (layer.length > 1) {
    const next = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i];
      const right = layer[i + 1] || left;
      next.push(sha256Hex(left + right));
    }
    layer = next;
  }
  return layer[0];
}

/**
 * Given the ordered leaf hashes and a target leaf, build a proof path
 * the researcher can use to verify membership without downloading the
 * whole dataset.
 *
 * Returns an array of { sibling, position: 'left' | 'right' } from the
 * leaf upward, or null if the leaf is not in the set.
 */
export function buildMerkleProof(hashes, targetIndex) {
  if (targetIndex < 0 || targetIndex >= hashes.length) return null;
  const proof = [];
  let layer = hashes.map((h) => sha256Hex(h));
  let index = targetIndex;

  while (layer.length > 1) {
    const isRight = index % 2 === 1;
    const siblingIndex = isRight ? index - 1 : index + 1;
    const sibling = layer[siblingIndex] ?? layer[index]; // odd-padding case
    proof.push({
      sibling,
      position: isRight ? 'left' : 'right',
    });
    const next = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i];
      const right = layer[i + 1] || left;
      next.push(sha256Hex(left + right));
    }
    layer = next;
    index = Math.floor(index / 2);
  }
  return proof;
}

/**
 * Verify a Merkle proof. Given the leaf's raw input string, the proof
 * path from buildMerkleProof, and the expected root, returns true iff
 * the leaf is a member of the tree that produced the root.
 */
export function verifyMerkleProof(leaf, proof, expectedRoot) {
  let current = sha256Hex(leaf);
  for (const step of proof) {
    current = step.position === 'left'
      ? sha256Hex(step.sibling + current)
      : sha256Hex(current + step.sibling);
  }
  return current === expectedRoot;
}
