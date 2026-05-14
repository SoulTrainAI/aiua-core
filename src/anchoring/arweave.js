// Arweave permanent-storage anchoring for the Aiua Archive.
//
// Extracted from the Aiua platform's lib/storage.js as of 2026-05-13.
// Every biweekly anchor uploads the full sanitized JSONL for the
// anchor window to Arweave. The Arweave transaction id is stored
// alongside the Cardano transaction id (see src/anchoring/cardano.js)
// in the platform's dataset_anchors table and published in the
// public dataset alongside every row that belongs to that anchor.
//
// A researcher can fetch any anchor by its Arweave tx id at
// https://arweave.net/<tx_id>, recompute the SHA-256 merkle root
// of the JSONL (see src/anchoring/merkle.js), and verify it matches
// the merkle_root field in the corresponding Cardano transaction
// metadata label 1984.
//
// Required environment variable:
//   ARWEAVE_WALLET_KEY    JSON wallet key (the full JSON, not a path).
//                         If absent, all upload calls return null and
//                         log "ARWEAVE_WALLET_KEY not set". The
//                         anchoring cron treats null returns as a
//                         soft failure and retries on the next run.
//
// External dependency: arweave (npm package).

import Arweave from 'arweave';

let _arweave = null;
function getArweave() {
  if (!_arweave) {
    _arweave = Arweave.init({ host: 'arweave.net', port: 443, protocol: 'https' });
  }
  return _arweave;
}

function getWalletKey() {
  const raw = process.env.ARWEAVE_WALLET_KEY;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Upload arbitrary data (typically the JSONL of an anchor window) to
 * Arweave under the Aiua-AI app tag. Caller supplies additional tags
 * for chain-side indexing (e.g. anchor week, contribution count).
 *
 * Returns the Arweave transaction id on success, or null on any
 * failure (missing key, network error, rejected post).
 *
 * @param {Buffer|Uint8Array|string} data  Payload to upload
 * @param {Record<string, string|number>} tags  Custom tags
 * @returns {Promise<string|null>}  Arweave tx id, or null
 */
export async function uploadDataToArweave(data, tags = {}) {
  const key = getWalletKey();
  if (!key) {
    console.log('[Arweave] ARWEAVE_WALLET_KEY not set, skipping');
    return null;
  }

  try {
    const arweave = getArweave();
    const tx = await arweave.createTransaction({ data }, key);

    if (!tags['Content-Type']) tx.addTag('Content-Type', 'application/json');
    tx.addTag('App-Name', 'Aiua-AI');
    for (const [k, v] of Object.entries(tags)) {
      tx.addTag(k, String(v));
    }

    await arweave.transactions.sign(tx, key);
    const response = await arweave.transactions.post(tx);

    if (response.status === 200 || response.status === 202) {
      console.log(`[Arweave] Upload successful: https://arweave.net/${tx.id}`);
      return tx.id;
    }
    console.error('[Arweave] Post failed:', response.status);
    return null;
  } catch (e) {
    console.error('[Arweave] Upload error:', e.message);
    return null;
  }
}

/**
 * Return the public Arweave URL for a transaction id, or null if id
 * is falsy. Useful for building dataset rows that reference the anchor.
 */
export function arweaveUrl(txId) {
  return txId ? `https://arweave.net/${txId}` : null;
}

/**
 * Check whether an Arweave transaction has reached confirmed status.
 * Useful for the platform's anchor verification cron and for any
 * external auditor wanting to confirm an anchor is durable.
 */
export async function isArweaveConfirmed(txId) {
  try {
    const arweave = getArweave();
    const status = await arweave.transactions.getStatus(txId);
    return status.confirmed != null;
  } catch {
    return false;
  }
}

/**
 * Estimate the cost in AR (Arweave native token) of uploading a
 * payload of a given size. Returns null on lookup failure.
 *
 * @param {number} bytes  Payload size in bytes
 * @returns {Promise<string|null>}  AR amount as a decimal string, or null
 */
export async function getArweaveCost(bytes) {
  try {
    const arweave = getArweave();
    const winston = await arweave.transactions.getPrice(bytes);
    return arweave.ar.winstonToAr(winston);
  } catch {
    return null;
  }
}
