# Sustainability

**The truth about AI and the environment, and how Aiua is designed to be radically carbon-negative.**

Most "AI is green" claims are marketing. Most "AI is destroying the planet" claims are exaggerated. The honest picture is in between, and it depends heavily on what you actually do. This page lays out the real numbers, compares them to everyday activities, and explains how Aiua's reforestation funding turns the platform into a net carbon sink.

We update this page when new research comes in, and we cite sources so you can check our math.

---

## What an AI query actually costs

### Electricity

A typical AI chatbot query (the kind that uses a fast, efficient model like Claude Haiku, which is what Aiua uses for most interactions) consumes roughly **0.3 watt-hours of electricity**.

For context, OpenAI CEO Sam Altman publicly disclosed in June 2025 that a typical ChatGPT query uses approximately 0.34 Wh. Independent academic benchmarks place GPT-4o at around 0.42 Wh per short query. Claude Haiku, being a smaller and more efficient model than GPT-4o or full ChatGPT, is on the lower end of this range. We use 0.3 Wh as a conservative working estimate for a typical Aiua AI interaction.

**Comparisons (all in watt-hours):**

| Activity | Energy used |
|---|---|
| One typical Aiua AI interaction | 0.3 Wh |
| One Google search | 0.3 Wh |
| One minute of YouTube streaming | 1.5 Wh |
| Charging a smartphone to full | 10 Wh |
| One LED bulb running for one hour | 10 Wh |
| One hour of laptop use | 50 Wh |
| One load of laundry (washer + dryer) | 3,000 Wh |
| Driving one mile in an electric car | 250 Wh |
| Driving one mile in a gasoline car (energy equivalent) | 11,000 Wh |

A heavy Aiua user generating 100 AI interactions per day uses about 30 Wh per day, roughly the same as charging three smartphones to full.

### Carbon

Converting electricity to CO2 emissions depends on the grid the data center runs on. At the global average grid intensity (430 g CO2 per kWh, IEA 2025), 0.3 Wh of electricity produces about **0.13 grams of CO2**.

Major AI providers (Anthropic, Google, Microsoft) buy renewable energy and report carbon intensities significantly below the global average, so this is a conservative estimate that overstates the actual footprint.

**Comparisons (all in grams of CO2):**

| Activity | CO2 emitted |
|---|---|
| One typical Aiua AI interaction | 0.13 g |
| Sending one email with attachment | 50 g |
| One load of laundry (washer + dryer) | 1,300 g |
| Driving one mile (average car) | 400 g |
| One serving of beef | 6,000 g |
| One round-trip flight, NYC to LA | 1,000,000 g (1 tonne) |
| One year of average US household electricity | 4,800,000 g (4.8 tonnes) |

A heavy user generating 100 AI interactions per day produces about 13 grams of CO2 daily, or roughly 4.7 kg per year. That is less CO2 than driving 12 miles in an average car, for an entire year of intensive AI use.

### Why these numbers might surprise you

You may have read that "an AI query uses 10 times more energy than a Google search." That figure originated in a 2023 analysis (Alex de Vries) based on GPT-3-era inference at roughly 3 Wh per query, compared to a Google search at roughly 0.3 Wh. The 10x figure has been repeated widely since.

It is now outdated. Three things changed:

- **Models got dramatically more efficient.** Newer models like Claude Haiku, GPT-4o, and Gemini Flash use far less energy per query than GPT-3 did, through architectural improvements (Mixture-of-Experts, better hardware utilization, more efficient attention mechanisms).
- **OpenAI publicly disclosed current numbers.** Sam Altman, June 2025: a typical ChatGPT query uses ~0.34 Wh, essentially the same as a Google search.
- **Independent analyses converged on the new range.** Epoch AI re-ran the math with current hardware assumptions and concluded older estimates were roughly 10x too high.

That said, the 10x claim is still approximately accurate in specific scenarios where AI work is genuinely heavier than a search:

- **Reasoning models** (o1, o3, DeepSeek-R1) generate long internal reasoning chains before producing an answer. These can consume 10 to 70 times more energy than a standard chatbot query.
- **Long-context processing** (uploading a document, a codebase, or a long PDF for analysis). Processing 100,000 tokens of input is far more expensive than a 50-word question.
- **Agentic AI workflows** like AI coding assistants that run many tool calls per task. These can burn through thousands of tokens per single user request.
- **Image and video generation** uses 10 to 100 times more energy per output than text generation. A single AI-generated image can cost more than 100 chatbot queries.

**For Aiua specifically:** the platform uses Claude Haiku (Anthropic's smallest and most efficient model) for the vast majority of interactions. Aiua queries are short reflections, scoring, and feedback, without long document uploads or reasoning chains. The ~0.3 Wh estimate is appropriate for typical Aiua usage. We do not use image generation, video generation, or reasoning models in any user-facing feature.

If we ever add features that would substantially change this profile, we will update this page.

### Water

Data centers use water in two places: directly for evaporative cooling at the data center itself, and indirectly at the power plants generating the electricity. Most estimates that include both end up around **2 milliliters per watt-hour of AI inference**.

For a typical 0.3 Wh Aiua query, that works out to roughly **0.6 milliliters of water**, including both on-site cooling and the water consumed at the power plant.

**Comparisons (all in milliliters):**

| Activity | Water used |
|---|---|
| One typical Aiua AI interaction | 0.6 ml |
| Brushing teeth (with tap left running, 30 seconds) | 4,000 ml |
| One toilet flush | 6,000 ml |
| One five-minute shower (typical) | 38,000 ml |
| One load of laundry | 80,000 ml |
| Watering one square meter of lawn | 30,000 ml per week |
| Producing one beef patty (from cow to plate) | 1,800,000 ml (1,800 L) |

A heavy user generating 100 AI interactions per day uses about 60 ml of water for AI, which is less than one-tenth of a single toilet flush.

We do not want to minimize this. At global scale, AI water consumption is significant: estimates put total AI water usage in 2025 at 312 to 764 billion liters worldwide. But at the level of individual use, AI water consumption is a rounding error compared to nearly any other daily activity.

### What we are NOT counting

We focus on inference because that is what Aiua actually does. We are not counting:

- **Training costs.** GPT-4 training reportedly consumed 50-62 gigawatt-hours of electricity. Aiua does not train models; we use existing models via API. The training cost was paid once, spread across billions of users.
- **Data center construction.** Building a data center has a large embodied carbon footprint (concrete, steel, chip manufacturing). This is amortized across the data center's full lifetime of compute and shared across thousands of customers. Estimates suggest this adds 10-20% to the lifetime per-query footprint.
- **Hardware refresh cycles.** GPUs are replaced every few years, with embodied carbon in the new hardware. Similarly amortized.

If you double our numbers above, you account roughly for all of these together. Even doubled, a heavy Aiua user is responsible for under 10 kg of CO2 per year, less than one day of average US household emissions.

---

## How Aiua makes itself radically carbon-negative

Honest accounting is the floor. Our goal is not to be carbon-neutral. It is to be a **reforestation engine**: every dollar that flows through Aiua should plant more trees than the AI usage costs by orders of magnitude.

### The mechanism

Aiua accepts donations and processes payments through Stripe, Square, and cryptocurrency. **20% of every donation is automatically allocated to tree planting through Digital Humani.** Digital Humani is a transparent tree-planting service that partners with vetted reforestation organizations, primarily One Tree Planted.

At the current price point of $1 per tree planted (the industry minimum for responsible reforestation, per Digital Humani's own pricing), every $5 donation plants one tree. Survival rates reported by One Tree Planted exceed 90%.

### What a tree actually does for the climate

A mature tropical tree sequesters approximately 10 to 25 kg of CO2 per year from the atmosphere, depending on species, climate, soil, and growth stage. Over a typical lifetime of 30 to 50 years, a single surviving tree captures **360 to 1,250 kg of CO2 in total** (assuming a 40-year average lifetime).

### The math

Pulling it all together with conservative assumptions:

- 1 surviving tree, 40-year lifetime, lower-bound 10 kg/yr sequestration: **400 kg lifetime CO2 captured**
- A heavy Aiua user's annual AI carbon footprint, with embodied carbon doubled for safety: **roughly 10 kg/year**
- One surviving tree from one $5 donation offsets, over its lifetime, approximately **40 years of one heavy user's annual AI emissions**

Looked at another way: a single $5 donation offsets the lifetime AI carbon footprint of one heavy user by **more than 40 times over**, even at the lower bound of tree sequestration and the upper bound of AI emissions.

Scale it up: a $25 donation plants 5 trees that, over their lifetimes, sequester roughly **1,800 to 4,500 kg of CO2**. That is the equivalent of taking one car off the road for 4 to 11 years.

### Why we are aiming higher than neutral

Carbon-neutral is the absolute minimum. Climate science tells us the world needs not just to stop emitting, but to actively draw carbon out of the atmosphere. Reforestation is one of the most cost-effective ways to do this, and the trees we plant continue sequestering CO2 long after the AI query that triggered the donation is forgotten.

The more Aiua grows, the more we plant. The more we plant, the more carbon we pull out of the atmosphere. The math compounds in the right direction. This is what we mean by "reforestation engine."

---

## Donation allocation transparency

So you know exactly where your money goes if you donate:

- **20%** flows directly to tree planting via Digital Humani.
- **80%** supports Aiua LLC platform operations, infrastructure, AI provider costs (Anthropic, OpenAI, Whisper), payment processing fees, and development. Donations are revenue for the LLC that keep the lights on. They do not flow to the public treasury.

The public treasury is funded separately, from paid dataset API revenue, not from donations. The treasury exists for community-governed allocation per the public roadmap. We make no representation, promise, or guarantee regarding how treasury funds will ultimately be allocated, whether contributors will receive any form of compensation, or whether any future governance token will be launched, distributed, or have value. See the Aiua Terms of Service Section 7.3 and Privacy Policy Section 5.3.

---

## Sources and methodology

This page is intentionally cited so you can verify our numbers.

- **AI inference energy:** Sam Altman, public disclosure June 2025 (typical ChatGPT query ~0.34 Wh). Jegham et al., arXiv:2505.09598 (GPT-4o ~0.42 Wh ± 0.13). Epoch AI analysis (~0.3 Wh per query). Devera AI Water and Energy Usage Report 2026 (Claude 3.7 Sonnet ~0.84 Wh/short query; Haiku lower). Earlier "10x Google search" estimate from Alex de Vries (2023) reflected GPT-3-era inference and is no longer current for standard chatbot queries.
- **Grid carbon intensity:** International Energy Agency, 2025 global average ~430 g CO2/kWh (down from 445 in 2024).
- **AI water usage:** Independent benchmarking by Jegham et al. (GPT-4o short query ~1.2 ml including off-site water). Google self-disclosure (Gemini median ~0.26 ml on-site). University of California Riverside (100-word AI prompt ~519 ml, includes generous off-site assumptions). We use ~2 ml/Wh as the working factor per The Conversation, September 2025, with our 0.3 Wh estimate producing ~0.6 ml/query.
- **Comparisons to everyday activities:** US EPA, US EIA, IPCC AR6, and Our World in Data's Hannah Ritchie analyses (2025-2026).
- **Tree sequestration:** One Tree Planted FAQ, US Forest Service, Forest Resources of the United States 2017 report.
- **Tree pricing and survival rates:** Digital Humani correspondence (May 2026), One Tree Planted FAQ (https://onetreeplanted.org/pages/faq).

This page is a living document. If you find an error or a more recent source, please open an issue at https://github.com/SoulTrainAI/aiua-core or email aiua.earth@proton.me.

---

*Last refreshed: May 13, 2026.*
