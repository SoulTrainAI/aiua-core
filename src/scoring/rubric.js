// Aiua scoring rubric — dimension names and point caps.
//
// Extracted from the Aiua platform (version 2026-04-15). This file
// documents the 12-dimension, 100-point scoring framework the platform
// uses on every qualifying contribution. The AI system prompt that
// implements the scoring is proprietary (publishing it would enable
// adversarial gaming), but the framework itself is fully public: every
// dimension, its maximum point value, and the qualifying threshold are
// audit-able from the dataset.
//
// Every scored contribution in the dataset carries the 12 per-dimension
// scores and the total, so researchers can reproduce the total from the
// parts and verify nothing is being weighted differently in
// post-processing.

/** Per-dimension maximum point values (rubric v3.0). Total = 100. */
export const DIMENSION_CAPS = {
  // Core values (0-8 each, 5 dimensions, 40 points total)
  score_life:         8,
  score_liberty:      8,
  score_kinship:      8,
  score_ecology:      8,
  score_legacy:       8,

  // Supporting values (0-6 each, 2 dimensions, 12 points total)
  score_truth:        6,
  score_justice:      6,

  // Wisdom dimensions (0-6, 0-6, 0-4 respectively, 16 points total)
  score_wisdom:       6,
  score_perspective:  6,
  score_humility:     4,

  // Quality indicators (0-16 each, 2 dimensions, 32 points total)
  score_authenticity: 16,
  score_depth:        16,
};

/** Ordered list of dimension keys (matches column order in the dataset). */
export const SCORE_KEYS = Object.keys(DIMENSION_CAPS);

/** Qualifying threshold for inclusion in the Aiua Archive. */
export const QUALIFYING_THRESHOLD = 50;

/** Band boundaries for dataset filtering. */
export const BANDS = {
  qualifying:  { min: 50, max: 64 },  // 'a good contribution'
  strong:      { min: 65, max: 79 },  // 'strong'
  exceptional: { min: 80, max: 100 }, // 'exceptional and rare'
};

/** Total of all dimension caps; must always equal 100 for rubric v3.0. */
export const TOTAL_CAP = Object.values(DIMENSION_CAPS).reduce((a, b) => a + b, 0);

if (TOTAL_CAP !== 100) {
  // Caught at import time; fails loud rather than silently drifting.
  throw new Error(`Rubric caps must sum to 100, got ${TOTAL_CAP}`);
}

/**
 * Clamp a scores object to the rubric caps. Useful when verifying that
 * a published row's per-dimension scores are within the legal ranges.
 */
export function clampScores(scores) {
  const out = {};
  for (const key of SCORE_KEYS) {
    const value = Number(scores?.[key] ?? 0);
    out[key] = Math.max(0, Math.min(DIMENSION_CAPS[key], Math.round(value)));
  }
  return out;
}

/**
 * Compute the total from a scores object. Verifies per-dimension caps
 * are not exceeded; throws if they are.
 */
export function computeTotal(scores) {
  let total = 0;
  for (const key of SCORE_KEYS) {
    const value = Number(scores?.[key] ?? 0);
    if (value < 0 || value > DIMENSION_CAPS[key]) {
      throw new RangeError(`Score ${key}=${value} out of range [0, ${DIMENSION_CAPS[key]}]`);
    }
    total += value;
  }
  return total;
}
