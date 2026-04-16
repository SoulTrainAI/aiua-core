// Aiua Archive dataset schema — machine-readable field list.
//
// Extracted from the Aiua platform (version 2026-04-15). Each published
// contribution row in the JSONL export conforms to this schema.
//
// Free fields are CC0 and included in every researcher-accessible
// download. Premium fields are encrypted under the platform's
// DATASET_MASTER_KEY (see src/encryption/dataset-encryption.js) and
// automatically become readable if the Dead Man's Switch fires
// (see src/dead-mans-switch/logic.js).

export const DATASET_VERSION = '3.0.0';

/** Fields published in the clear for every qualifying contribution. */
export const FREE_FIELDS = [
  // Identity (anonymous)
  { name: 'id',                       type: 'uuid',    note: 'contribution id (random)' },
  { name: 'contributor_hash',         type: 'sha256',  note: 'opaque contributor id' },
  { name: 'created_at',               type: 'iso8601', note: 'submission timestamp (UTC)' },
  { name: 'epoch',                    type: 'string',  note: 'private_beta | alpha' },

  // Content
  { name: 'prompt_text',              type: 'string',  note: 'the prompt the user responded to' },
  { name: 'content_sanitized',        type: 'string',  note: 'PII-sanitized response (public)' },
  { name: 'content_hash',             type: 'sha256',  note: 'hash of the original, for integrity' },
  { name: 'content_hash_sanitized',   type: 'sha256',  note: 'hash of the sanitized version' },
  { name: 'sanitization_changed',     type: 'boolean', note: 'true if the sanitizer touched the text' },
  { name: 'sanitization_bracket_count', type: 'integer', note: 'number of [brackets] added' },

  // Scoring (see src/scoring/rubric.js for caps)
  { name: 'score_life',               type: 'integer', note: '0..8' },
  { name: 'score_liberty',            type: 'integer', note: '0..8' },
  { name: 'score_kinship',            type: 'integer', note: '0..8' },
  { name: 'score_ecology',            type: 'integer', note: '0..8' },
  { name: 'score_legacy',             type: 'integer', note: '0..8' },
  { name: 'score_truth',              type: 'integer', note: '0..6' },
  { name: 'score_justice',            type: 'integer', note: '0..6' },
  { name: 'score_wisdom',             type: 'integer', note: '0..6' },
  { name: 'score_perspective',        type: 'integer', note: '0..6' },
  { name: 'score_humility',           type: 'integer', note: '0..4' },
  { name: 'score_authenticity',       type: 'integer', note: '0..16' },
  { name: 'score_depth',              type: 'integer', note: '0..16' },
  { name: 'total_score',              type: 'integer', note: '0..100, sum of the twelve scores' },
  { name: 'score_tier',               type: 'string',  note: 'qualifying | strong | exceptional' },

  // Provenance
  { name: 'voice_used',               type: 'boolean', note: 'whether the response was spoken' },
  { name: 'word_count',               type: 'integer', note: 'word count of the original' },
  { name: 'time_on_page_seconds',     type: 'integer', note: 'how long the user spent before submitting' },
  { name: 'edit_count',               type: 'integer', note: 'number of edit operations observed' },
  { name: 'provenance_state',         type: 'string',  note: 'anchored | pending' },

  // Merkle anchor
  { name: 'merkle_week',              type: 'string',  note: 'ISO date of the anchor the row belongs to' },
  { name: 'cardano_tx',               type: 'hex',     note: 'Cardano transaction hash for that anchor' },
  { name: 'arweave_tx',               type: 'string',  note: 'Arweave transaction id for that anchor' },
];

/**
 * Fields encrypted with the platform's DATASET_MASTER_KEY. Stored
 * alongside the free fields in the JSONL inside an ENC:AES256GCM:...
 * envelope under the key `premium`. Decryptable by any party after
 * the Dead Man's Switch triggers; otherwise decryptable only by
 * credentialed research partners.
 */
export const PREMIUM_FIELDS = [
  { name: 'content',                  type: 'string',  note: 'the original unsanitized response' },
  { name: 'prompt_orientation',       type: 'string',  note: 'internal orientation tag for the prompt' },
  { name: 'dominant_orientation',     type: 'string',  note: 'classified orientation of the response' },
  { name: 'demographic_overlay',      type: 'object',  note: 'age_range, gender, country, etc. where consented' },
  { name: 'location_confidence',      type: 'integer', note: '0..100 derived from independent signals' },
  { name: 'likely_country',           type: 'string',  note: 'ISO-3166-1 alpha-2 code' },
];

/**
 * Fields that are NEVER published under any circumstance.
 */
export const NEVER_PUBLISHED = [
  'user_id',            // Supabase auth uid
  'email',              // contributor email
  'ip',                 // IP address
  'fingerprint',        // device fingerprint
  'audio',              // voice recording (never stored server-side)
  'auth_token',         // any bearer token
];
