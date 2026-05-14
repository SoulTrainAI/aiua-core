# Sustainability Model

Aiua runs on paid AI services. Every interaction has a real dollar
cost. The platform tracks that cost per user, shows it on the
sustainability dashboard, and offsets it through tree planting via
Digital Humani.

## The 5× overhead multiplier

All cost constants in [`src/sustainability/constants.js`](../src/sustainability/constants.js)
are **tracked values**, not raw API costs. Each number is the raw
vendor cost multiplied by five. The multiplier covers:

- Hosting (Railway, Cloudflare, storage)
- Blockchain anchoring (Cardano transactions, Arweave uploads)
- Stripe and payment processing fees
- Tree planting ($1 per tree via Digital Humani)
- Developer time and tooling
- Platform overhead (monitoring, backups, admin)

Raw API cost is approximately 20% of the tracked value. This means
that if your dashboard says you have spent $0.50 on AI so far, the
actual Anthropic + ElevenLabs + OpenAI bill for you is about $0.10,
and the other $0.40 is platform overhead that your donations and
contribution value offset.

## Cost per interaction

Every value is in cents. See
[`src/sustainability/constants.js`](../src/sustainability/constants.js)
for the canonical numbers.

| Feature                   | Haiku (default) | Sonnet (Sage+) |
|---------------------------|-----------------|----------------|
| 12-dimension scoring      | 1.0             | 1.0 (always Haiku) |
| Safety classifier         | 0.5             | 0.5 (always Haiku) |
| Reflection / feedback     | 4.0             | 20.0           |
| Go Deeper question        | 1.5             | 7.5            |
| Advisor message           | 2.5             | 12.5           |
| Jane chatbot message      | 0.5             | 2.5            |
| Voice transcription (Whisper) | 3.0 / min   | 3.0 / min      |
| TTS character (ElevenLabs)| 0.015           | 0.015          |
| Translation (Haiku)       | 0.5             | 0.5            |

**Why scoring and safety are always Haiku**: the rubric is
calibrated against a single model. Letting users pick the scoring
model would create two incompatible scoring histories. Safety is
Haiku because it needs to be fast.

## Balance thresholds

Each user has a running balance: `contribution_value_cents` (points
earned on shares, valued at 1 point = 1 cent at launch) minus
`cumulative_ai_cost_cents`. The status bands:

| Net balance (cents) | Status            | Platform behavior |
|---------------------|-------------------|-------------------|
| ≥ -50               | `healthy`         | Normal access |
| -50 to -150         | `soft_nudge`      | Dismissable nudge |
| -150 to -300        | `persistent_nudge`| Persistent nudge |
| < -300              | `gated`           | AI features pause until balance recovers |

Subscribers (`$5/month`) are always `subscriber` and bypass the
gate. Donations of any size push the balance back into healthy.

## Carbon accounting

The runtime uses a conservative heuristic: **5 grams of CO2 per $1
of AI compute**. This covers data center electricity and cooling for
the actual model inference. The `estimateCO2Grams(costCents)` helper
in constants.js returns grams.

Every $5 donation plants one tree through Digital Humani. A typical
tropical sapling sequesters 10 to 25 kg of CO2 per year depending on
species and climate. One tree offsets more than the lifetime AI
footprint of ~50 heavy users at current rates, which is why the
platform is net carbon-negative from day one.

## Development footprint

The platform itself was built with heavy AI assistance. That
development cost is tracked using the same methodology: raw
Anthropic usage was approximately **$225** during construction,
which with the 5× overhead applies becomes a tracked cost of
approximately **$1,125**. At 5 g CO2 per $1 that's about **13 kg
CO2**. The trees already planted through Digital Humani sequester
far more than that annually.

## Premium AI choice

Sage tier (5,000+ points) and above can opt into Claude Sonnet for
reflection, Go Deeper, and advisor. This increases the tracked cost
on those interactions by 5x because Sonnet is approximately 5x to 8x more expensive
per token than Haiku. The scoring model does not change.

Premium users who want to keep their balance healthy typically
subscribe ($5/month), which bypasses the gate entirely.
