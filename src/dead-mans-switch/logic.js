// Dead Man's Switch — encryption key publication if the platform goes
// silent.
//
// Extracted from the Aiua platform (version 2026-04-15). The switch
// watches the timestamp of the most recent successful biweekly anchor.
// If that timestamp falls behind the configured threshold (365 days by
// default), the master key for premium dataset fields is published to
// Cardano and Arweave, permanently decrypting the full archive. This
// gives users a guarantee that their data won't be locked away if Aiua
// disappears.
//
// This module contains the pure state-machine logic. The production
// platform wraps it with alerting, admin emails, and the actual key
// publication plumbing. The logic here is what researchers need to
// understand and audit.

export const DEFAULT_THRESHOLD_DAYS = 365;
export const WARNING_MILESTONES = [30, 7]; // days remaining at which to alert

/**
 * @typedef {Object} DMSState
 * @property {boolean} is_enabled
 * @property {string|null} last_successful_anchor  ISO timestamp
 * @property {string} created_at                   ISO timestamp
 * @property {string|null} triggered_at            ISO timestamp, non-null once fired
 * @property {number} threshold_days
 */

/**
 * Given the current DMS state and "now", classify what the system
 * should do this tick.
 *
 * Returns one of:
 *   { action: 'disabled' }
 *   { action: 'already_triggered', triggeredAt }
 *   { action: 'watching', daysSince, daysRemaining }
 *   { action: 'warn', daysSince, daysRemaining, severity: 'normal' | 'urgent' }
 *   { action: 'trigger', daysSince }
 */
export function classifyDmsTick(state, now = new Date()) {
  if (!state || !state.is_enabled) return { action: 'disabled' };
  if (state.triggered_at) {
    return { action: 'already_triggered', triggeredAt: state.triggered_at };
  }

  const thresholdDays = state.threshold_days ?? DEFAULT_THRESHOLD_DAYS;
  const lastAnchor = state.last_successful_anchor
    ? new Date(state.last_successful_anchor)
    : new Date(state.created_at);
  const daysSince = Math.floor((now.getTime() - lastAnchor.getTime()) / (1000 * 60 * 60 * 24));
  const daysRemaining = thresholdDays - daysSince;

  if (daysSince >= thresholdDays) {
    return { action: 'trigger', daysSince };
  }

  const hit = WARNING_MILESTONES.find((m) => daysRemaining <= m && daysRemaining > 0);
  if (hit) {
    return {
      action: 'warn',
      daysSince,
      daysRemaining,
      severity: hit === WARNING_MILESTONES[WARNING_MILESTONES.length - 1] ? 'urgent' : 'normal',
    };
  }

  return { action: 'watching', daysSince, daysRemaining };
}

/**
 * Produce the public "key publication" payload that the platform
 * submits to Cardano + Arweave when the DMS fires. The shape is fixed
 * so independent watchers can verify publication.
 *
 * @param {object} escrowBlob  result of escrowMasterKey(masterKey, passphrase)
 * @param {string} passphrase  the passphrase that will decrypt escrowBlob
 * @param {string} anchorTxHint optional reference to the last successful anchor
 */
export function buildPublicationPayload(escrowBlob, passphrase, anchorTxHint) {
  return {
    app: 'Aiua',
    type: 'dead-mans-switch-release',
    version: 1,
    escrow: escrowBlob,
    passphrase,
    last_successful_anchor: anchorTxHint || null,
    published_at: new Date().toISOString(),
    note: 'The escrow blob above can be decrypted with the passphrase to recover the dataset master key. See src/encryption/dataset-encryption.js for the decryption code.',
  };
}
