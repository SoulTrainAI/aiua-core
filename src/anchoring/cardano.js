// Cardano blockchain anchoring for the Aiua Archive.
//
// Extracted from the Aiua platform's app/api/cron/anchor/route.js
// as of 2026-05-13. Every 1st and 15th of the month the platform
// builds a Merkle root over all contribution hashes that are at least
// 7 days old and not yet anchored (see src/anchoring/merkle.js),
// then submits a Cardano mainnet transaction whose metadata carries
// the root plus anchoring stats. The transaction metadata label is
// 1984 (a deliberate Orwell reference).
//
// A researcher can query any Cardano explorer for transactions
// containing metadata label 1984 from our anchoring wallet,
// extract the merkle_root field, and recompute the root from the
// published JSONL on Arweave (see src/anchoring/arweave.js) to
// verify the platform anchored exactly what it claims.
//
// Required environment variables (provided by the platform deployment):
//   BLOCKFROST_API_KEY    Blockfrost API key for Cardano mainnet
//   CARDANO_WALLET_SKEY   Wallet signing key, OR
//   CARDANO_MNEMONIC      Wallet seed phrase (alternative to SKEY)
//
// External dependency: lucid-cardano (installed in the platform).

export const METADATA_LABEL = 1984;

/**
 * Build the metadata object that goes into the Cardano transaction.
 * The shape is fixed so independent watchers can scan the chain for
 * Aiua anchors deterministically.
 *
 * @param {string} merkleRoot  64-char hex SHA-256 root from buildMerkleRoot
 * @param {string} anchorDate  ISO date 'YYYY-MM-DD'
 * @param {number} count       number of contributions in the tree
 * @returns {{ 1984: object }}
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

/**
 * Submit a Cardano transaction carrying the anchor metadata.
 *
 * Returns { txHash, reason }:
 *   - On success: { txHash: '<hex>', reason: null }
 *   - On configuration miss (missing keys): { txHash: null, reason: 'no_keys' }
 *   - On any other failure: { txHash: null, reason: '<error message>' }
 *
 * @param {string} merkleRoot  64-char hex SHA-256 root from buildMerkleRoot
 * @param {string} anchorDate  ISO date 'YYYY-MM-DD'
 * @param {number} count       number of contributions in the tree
 */
export async function anchorToCardano(merkleRoot, anchorDate, count) {
  const skey = process.env.CARDANO_WALLET_SKEY;
  const mnemonic = process.env.CARDANO_MNEMONIC;
  if (!process.env.BLOCKFROST_API_KEY || (!skey && !mnemonic)) {
    console.log('[Anchor] Cardano skipped, BLOCKFROST:', !!process.env.BLOCKFROST_API_KEY, 'SKEY:', !!skey, 'MNEMONIC:', !!mnemonic);
    return { txHash: null, reason: 'no_keys' };
  }
  try {
    console.log('[Anchor] Loading Lucid with', skey ? 'SKEY' : 'MNEMONIC');
    const { Lucid, Blockfrost } = await import('lucid-cardano');
    const lucid = await Lucid.new(
      new Blockfrost('https://cardano-mainnet.blockfrost.io/api/v0', process.env.BLOCKFROST_API_KEY),
      'Mainnet'
    );
    if (skey) lucid.selectWalletFromPrivateKey(skey);
    else lucid.selectWalletFromSeed(mnemonic);
    const ownAddress = await lucid.wallet.address();
    console.log('[Anchor] Wallet address:', ownAddress.slice(0, 25) + '...');
    const metadata = buildAnchorMetadata(merkleRoot, anchorDate, count);
    const tx = await lucid
      .newTx()
      .payToAddress(ownAddress, { lovelace: 2_000_000n })
      .attachMetadata(METADATA_LABEL, metadata[METADATA_LABEL])
      .complete();
    const signed = await tx.sign().complete();
    const txHash = await signed.submit();
    console.log('[Anchor] Cardano TX submitted:', txHash);
    return { txHash, reason: null };
  } catch (e) {
    console.error('[Anchor] Cardano TX failed:', e.message);
    return { txHash: null, reason: e.message };
  }
}
