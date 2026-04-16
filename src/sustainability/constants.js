// Aiua sustainability model — public cost constants.
//
// Extracted from the Aiua platform (version 2026-04-15). The platform
// tracks every AI interaction against a per-user cost ledger so users
// can see what their usage actually costs, and so donations and
// contributions can offset it. All values are in cents with a 5x
// overhead multiplier baked in (covers: hosting, blockchain anchoring,
// Stripe fees, tree planting, developer time, and platform overhead).
// Raw API costs are approximately 20% of the tracked values.
//
// See docs/sustainability.md for the full explanation.

/** Costs when the user's switchable features run on Haiku (default). */
export const AI_COSTS = {
  SCORING:      1.0,    // raw ~$0.002 per Haiku scoring call
  SAFETY:       0.5,    // raw ~$0.001 per Haiku safety classifier
  REFLECTION:   4.0,    // raw ~$0.008 per Haiku reflection
  GO_DEEPER:    1.5,    // raw ~$0.003 per Go Deeper round
  ADVISOR_MSG:  2.5,    // raw ~$0.005 per advisor message
  CHAT_MSG:     0.5,    // raw ~$0.001 per chatbot message
  TRANSCRIBE:   3.0,    // raw ~$0.006 per minute of Whisper (capped per call)
  TTS_CHAR:     0.015,  // raw ~$0.00003 per character (ElevenLabs)
  TTS_AVERAGE:  7.5,    // raw ~$0.015 per average TTS call (fallback)
  TRANSLATION:  0.5,    // raw ~$0.001 per translation call
};

/** Costs when a Sage+ user opts into Sonnet for switchable features. */
export const AI_COSTS_SONNET = {
  SCORING:      1.0,    // scoring always uses Haiku
  SAFETY:       0.5,    // safety always uses Haiku
  REFLECTION:   20.0,
  GO_DEEPER:    7.5,
  ADVISOR_MSG:  12.5,
  CHAT_MSG:     2.5,
  TRANSCRIBE:   3.0,    // Whisper, not Claude
  TTS_CHAR:     0.015,  // ElevenLabs, not Claude
  TTS_AVERAGE:  7.5,    // ElevenLabs, not Claude
  TRANSLATION:  0.5,    // translation stays on Haiku
};

/** 1 point = 1 cent of contribution value at launch. */
export const POINT_VALUE_CENTS = 1;

/** Balance thresholds (cents). Negative = user has burned more than they've added. */
export const THRESHOLDS = {
  SOFT_NUDGE:       -50,   // -$0.50: dismissable nudge
  PERSISTENT_NUDGE: -150,  // -$1.50: persistent nudge
  HARD_NUDGE:       -300,  // -$3.00: AI features pause until restored
};

/** Estimated CO2 in grams per cent of AI cost. ~5 g per $1 of cloud AI. */
export function estimateCO2Grams(costCents) {
  return (costCents / 100) * 5;
}

/**
 * Compute the sustainability status band from a net balance.
 * @param {{ netCents: number, isSubscriber: boolean }} input
 * @returns {'subscriber' | 'healthy' | 'soft_nudge' | 'persistent_nudge' | 'gated'}
 */
export function computeStatus({ netCents, isSubscriber }) {
  if (isSubscriber) return 'subscriber';
  if (netCents >= THRESHOLDS.SOFT_NUDGE) return 'healthy';
  if (netCents >= THRESHOLDS.PERSISTENT_NUDGE) return 'soft_nudge';
  if (netCents >= THRESHOLDS.HARD_NUDGE) return 'persistent_nudge';
  return 'gated';
}
