// Aiua sustainability model: public AI cost constants.
//
// Extracted from the Aiua platform (refreshed 2026-05-13). The
// platform tracks every AI interaction against a per-user cost ledger
// for financial dashboards. All values below are raw approximations
// of per-call API cost in cents (Haiku rates).
//
// History: The platform previously surfaced a dollar-balance gate to
// users (soft/persistent/hard nudges that throttled AI features when
// a user had burned more than they had contributed). That gate was
// deprecated on 2026-04-24 and replaced by the gem economy, which is
// the sole user-facing sustainability gate now. The constants below
// remain because the platform's admin financial dashboard and the
// per-contributor cost rollup still read them. The deprecated
// THRESHOLDS, computeStatus, and AI_COSTS_SONNET symbols from the
// April 15 version of this file have been removed; see the platform
// commit history for the deprecation.

/** Costs when the platform's switchable features run on Haiku (default). */
export const AI_COSTS = {
  SCORING:      1.0,    // raw ~$0.002 per Haiku scoring call
  SAFETY:       0.5,    // raw ~$0.001 per Haiku safety classifier
  REFLECTION:   1.5,    // raw ~$0.003 per Haiku reflection
  GO_DEEPER:    1.5,    // raw ~$0.003 per Go Deeper round
  ADVISOR_MSG:  2.5,    // raw ~$0.005 per advisor message
  CHAT_MSG:     0.5,    // raw ~$0.001 per chatbot message
  TRANSCRIBE:   3.0,    // raw ~$0.006 per minute of Whisper (capped per call)
  TTS_CHAR:     0.0075, // raw ~$0.000015 per character (OpenAI tts-1)
  TTS_AVERAGE:  2.25,   // raw ~$0.0045 per average TTS call (~300 chars)
  TRANSLATION:  0.5,    // raw ~$0.001 per translation call
};

/** 1 point = 1 cent of contribution value at launch. */
export const POINT_VALUE_CENTS = 1;

/**
 * Estimated CO2 in grams per cent of AI cost.
 * Rough estimate: $1 of cloud AI compute is approximately 5g CO2.
 */
export function estimateCO2Grams(costCents) {
  return (costCents / 100) * 5;
}
