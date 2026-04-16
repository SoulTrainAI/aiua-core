// Cardano transaction metadata shape used by the Aiua Archive anchor.
//
// Extracted from the Aiua platform (version 2026-04-15). Every anchor
// submits a Cardano mainnet transaction whose metadata carries the
// Merkle root for the week plus anchoring stats. The metadata label is
// 1984 (a deliberate George Orwell reference). A researcher can query
// any Cardano explorer for the transaction and recompute the root from
// the published JSONL.

export const METADATA_LABEL = 1984;

/**
 * Build the metadata object that goes into the Cardano transaction.
 * @param {string} merkleRoot  64-char hex SHA-256 root from buildMerkleRoot
 * @param {string} anchorDate  ISO date 'YYYY-MM-DD'
 * @param {number} count       number of contributions in the tree
 * @returns {{ [1984]: object }}
 */
export function buildAnchorMetadata(merkleRoot, anchorDate, count) {
  return {
    [METADATA_LABEL]: {
      app: 'Aiua',
      type: 'dataset-anchor',
      merkle_root: merkleRoot,
      week_ending: anchorDate,
      count,
      timestamp: new Date().toISOString(),
    },
  };
}

/**
 * Check whether a given Cardano metadata blob is one of our anchors.
 * Useful for researchers scanning the chain.
 */
export function isAnchorMetadata(metadata) {
  const body = metadata?.[METADATA_LABEL];
  return Boolean(body && body.app === 'Aiua' && body.type === 'dataset-anchor' && body.merkle_root);
}
