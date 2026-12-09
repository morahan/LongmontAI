---
id: edition-2026-12-09-slowing-down-shipping-on
date: 2026-12-09
publishAt: 2026-12-09T11:30:00-07:00
status: scheduled
title: "Slowing down, shipping on"
summary: "Labs delayed training and held back methods, and told governments about cracks in some widely used cryptography — while open models, proactive assistants, and a new robotaxi service kept shipping."
---

## Slowing down, shipping on

For most of this fortnight, two things were true at once. Some of the biggest AI labs slowed down: one delayed training its next model, both of the largest labs held back technical details about security findings, and both said so in public. And everything else kept moving. Open models you can download shipped, assistants learned to work on their own schedule, and a new robotaxi service opened in Las Vegas.

The headline story is cryptography, and it is easy to get wrong. **Unreleased models found weaknesses, defenders were told first, and NIST and an independent review group say today's post-quantum standards still hold.** (NIST is the U.S. National Institute of Standards and Technology, which publishes the standards. Post-quantum cryptography, or PQC, is encryption built to resist future quantum computers.)

A second argument ran underneath all of it: **how fast is this actually going, and how would anyone know?** OpenAI and Anthropic disagreed in public about which number tracks progress, an outside reviewer put a figure on it, and readers sent us more than fifty charts and posts making claims about speed. So this edition asks three questions of every big number: who measured it, compared with what, and has anyone else checked?

**In this edition:**

- **New this fortnight: the release board**: Amazon Ergo, OpenAI's dots, Gemini 4 Live, Ai2's Molmo 3, Qwen4-35B-A3B, Cursor's multiplayer agents, Motional's robotaxi service, and more
- **The week AI found cracks in cryptography**: what the labs and agencies said, how the news traveled, and what changes for you
- **Labs say slow down**: Anthropic's delay and 14-day experiment, and OpenAI's essay on limits
- **How fast is it going?** Two labs, two yardsticks, and one outside review
- **Math: from arithmetic mistakes to checked proofs** in three years
- **Open weights: shipped and promised**: who actually released a model you can download, and a five-question checklist
- **Three scoreboards**: LiveBench 2.0, a coding-agent ranking led by a router, and a new safety index
- **Agents get a calendar and a team**, plus three tools you can try
- **Voice: Gemini 4 Live** answers in under half a second and translates in your headphones
- **Compute and energy**: the largest known AI data center, and China's solar lead
- **Adoption and money**: agents that shop, a record month on Steam, phone agents, and a hedge fund's shrinking filing
- **Robotaxis and Tesla**, then **space and a dwarf-planet candidate**
- **Colorado watch**, **the long view**, **names that are easy to mix up**, and **key dates**
- **Takeaways** and **the slides**: the eleven-slide briefing, plus every image readers sent, one idea per slide

This edition covers **November 26–December 9, 2026** (America/Denver).

> **Evidence note:** Model launches, benchmark scores, and prices come from the companies that made them unless we name an independent source. When a company compares itself with a rival, the rival's numbers are the company's reading, not ours. Government and lab statements are what those institutions said; methods and exact timelines were withheld. Research posts from AI labs are the labs' own reports about themselves. Posts on X and slides from videos are people's own claims, not primary sources; we say so each time and tell you what we could and could not confirm. A few charts have no source we could find. They are labeled "unsourced" or "unverified."

![Longmont AI branded cover for the December 9 briefing: "Slowing down, shipping on." Brand layout, not a product screenshot.](/weekly-screenshots/2026.12.09/slide-01-slowing-down-cover.png)

## New this fortnight: the release board

Here is what shipped in this reporting window, according to each company's own page. Dates are the dates on those pages. A model's *weights* are the files that make up the trained model. "Open weights" means you can download them and run the model yourself; it does not always mean the license is unrestricted.

| Date | Release | Company | What it's for | How you get it |
| --- | --- | --- | --- | --- |
| Dec 1 | Amazon Ergo | Amazon | Agentic reasoning model for software and enterprise work | Open weights under Amazon's own free license |
| Dec 2 | Dots, wider rollout | OpenAI | Proactive assistants that take on ongoing tasks | ChatGPT Plus worldwide; Pro and Business plans; Enterprise on by default |
| Dec 2 | Gemini 4 Live and Live Translate | Google | Real-time spoken conversation and translation | Gemini app, Antigravity, Gemini Live API; rolling out in Search, Translate, and Meet |
| Dec 2 | Robotaxi service in Las Vegas | Motional | Autonomous rides booked through Uber | Uber app, in active service areas |
| Dec 3 | Molmo 3 (two sizes) | Ai2 | Open model for pointing at and reasoning about images | Weights, data, and code published |
| Dec 4 | Qwen4-35B-A3B | Alibaba's Qwen team | Open multimodal model for local and hosted use | Apache-2.0 license; on Hugging Face |
| Dec 7 | Multiplayer cloud agents | Cursor | Team agents you steer together in Slack, Teams, GitHub, Linear, Jira | Cursor team plans |

**Also shipped:** open models from IBM (Granite Vision 5.0 and Granite Docling V2, for reading documents), Google DeepMind (CellGemma, for predicting how human cells respond to treatments), JetBrains (Mellum2.1 Instruct, for coding), and Cohere (Transcribe 2, for speech to text); MiniMax's M4 flagship, with weights promised; Black Forest Labs' FLUX 3.1 image model; Alibaba's HappyWan video model; and version 1.0 of Nous Research's Hermes Agent. Eight of the fortnight's releases were audio models, the busiest category.

## The week AI found cracks in cryptography

![Branded timeline slide: November 30, December 2, and December 5, with the line "Defenders were told first." Illustrative framework, not a screenshot.](/weekly-screenshots/2026.12.09/slide-03-crypto-cracks.png)

Several separate things happened, and they are easy to blur together.

**November 30: Anthropic's lattice papers.** Anthropic published theoretical papers on a kind of math problem called a lattice problem, which underlies many newer encryption schemes ([Anthropic's formal-math repository](https://github.com/anthropics/formal-math/blob/main/lattices/README.md)). An independent group, the Cryptography Incident Review Group (CIRG), published an initial assessment the same day ([CIRG](https://cirg.org/statements/1/)). It says Anthropic's most prominent claim is a quantum algorithm against certain module-lattice problems. Applied to NIST's structured-lattice standards (ML-KEM, short for Module-Lattice-Based Key-Encapsulation Mechanism, used to set up secure connections, and ML-DSA, short for Module-Lattice-Based Digital Signature Algorithm, used for digital signatures), the attack "requires vastly more computation than the best previously known attacks," which are "already far beyond practical reach," and "the scale of the new attack is galactic." It also needs a large-scale quantum computer. CIRG says the result is significant in theory and recommends continuing the PQC transition, because the reported attack "falls far short of compromising the current NIST standards."

**December 1: the UK's cyber agency weighs in.** The UK's National Cyber Security Centre (NCSC), on December 1, said the lattice result leaves its migration advice unchanged, with a 2031 focus for high-priority systems. It called the work "significant theoretical work," and said the resources needed to turn it into a practical attack are "enormous and far beyond the capabilities of any realistic future computer" ([NCSC](https://www.ncsc.gov.uk/news/ncsc-statement-on-recent-post-quantum-cryptography-research)).

**December 2: the National Security Agency (NSA) speaks.** The NSA advised owners of national security systems to immediately speed up their move to post-quantum cryptography. It said "frontier SI companies have engaged with the U.S. government to responsibly disclose recent discoveries that impact the security of some cryptographic systems currently in use," and that adversaries are already collecting encrypted data to decrypt later. Its concrete steps are plain: list where you use cryptography, prioritize quantum-resistant firmware signatures and hardware roots of trust, specify CNSA 2.0 (the Commercial National Security Algorithm Suite 2.0, the government's approved set of algorithms) when buying, and design systems so algorithms can be swapped ([NSA](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/)).

**December 3: NIST responds.** NIST said it "has assessed the recent research results reported by Anthropic and remains confident in the security of our post-quantum cryptography standards." It told public and private organizations to "aggressively accelerate their planned transition to post quantum cryptography," prioritizing high-risk and critical systems, and said it and the wider cryptography community will re-evaluate how long today's quantum-vulnerable encryption will stay adequate. NIST says it "will soon release a revised and more aggressive deprecation timeline that emphasizes PQC deployment"; the statement gives no date ([NIST](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security)).

**December 5: a joint statement from Anthropic and OpenAI.** While testing unreleased models, researchers at each lab separately found weaknesses in some of the cryptography that protects the internet. The statement says the weaknesses "are in the underlying mathematics and have always existed," that "these findings do not affect NIST's post-quantum standards and they aren't an immediate threat to the public," and that they are "unrelated to Anthropic's recent papers on lattice cryptography." Both labs told the U.S. government, which referred to the discoveries in its December 2 announcement. Both say they are moving their own systems' migration up to the first half of 2027, with critical systems earlier, and that they are not publishing methods or exact timelines. They are also tightening security around their most capable models and adding safeguards so commercial and internal models cannot help develop new attacks on widely used cryptography ([Anthropic](https://www.anthropic.com/news/joint-statement-cryptography); [OpenAI](https://openai.com/index/joint-statement-recent-advances-cryptography/)).

**Why it matters.** AI models are now good enough at math that their makers think they must be handled like sensitive security tools: tested, kept tight, and disclosed to governments before the public. **What we can say:** the labs, the NSA, the NCSC, and NIST said this, CIRG assessed the lattice result, and NIST says it remains confident in its post-quantum standards and will soon publish a revised deprecation timeline. **What we cannot say:** which cryptography the joint statement's weaknesses affect, how serious they are, or how they were found. The labs withheld that on purpose.

**Limits.** These are statements, not independent tests. Only the lattice result has been assessed by outside bodies. CIRG called the cost of the new attack galactic. The NCSC said a practical attack would need resources "enormous and far beyond the capabilities of any realistic future computer," and NIST says it remains confident in its standards. No source we found says AI "broke" encryption.

![Branded slide: "Today's post-quantum standards still hold." Two quote cards: CIRG's assessment, "falls far short of compromising the current NIST standards," and NIST's statement, "remains confident in the security of our post-quantum cryptography standards," plus a plain-English note. Illustrative framework, not a screenshot.](/weekly-screenshots/2026.12.09/slide-04-pqc-still-holds.png)

### How the news traveled, and what changes for you

**What is changing.** Beyond the agencies, the companies that run the web's plumbing moved their dates. The internet was already planning to move to the newer standards over several years. That schedule just got shorter. Chrome plans to stop trusting one widely used older kind of certificate key in March 2027, Cloudflare moved its target to 2027, and Let's Encrypt plans quantum-resistant certificates in early February, according to [The Hacker News](https://thehackernews.com/2026/12/openai-and-anthropic-confirm.html). Mozilla [described](https://blog.mozilla.org/en/mozilla/post-quantum-transition/) the findings as "a substantial advance."

**What you should do.** Keep your phone, computer, and browser updated. The fixes arrive through ordinary updates. There is nothing to buy and nothing to panic about.

Three images from the week show how the news traveled:

- A **meme** called "the AI security doom loop" (labs build smarter AI, AI finds flaws, everyone panics, companies buy AI security tools). It is a joke with a real observation inside it: the same capability finds the flaws and sells the fix.
- A **viral post** saying everything will be fine because some encryption still works and people will "Patch The Planet." That is one person's opinion. It happens to match the official statements, but it is not a source.
- **X Money** announced its connections are "post-quantum ready." That covers data traveling between you and the service. Part of the setup it lists is still the older kind, so "ready" is the company's word.

Separately, Espresso Systems published a [proposal](https://github.com/EspressoSystems/PQSB) for making Bitcoin transactions safe against quantum computers without changing Bitcoin's rules. The speed figures differ between its own documents, the code has not been audited, and it is a research proposal, not something Bitcoin has adopted.

## Labs say slow down

![Branded slide: "Labs say slow down." Three cards: Anthropic's pretraining delay, Anthropic's 14-day wait, OpenAI's evolving limits. Illustrative framework, not a screenshot.](/weekly-screenshots/2026.12.09/slide-05-labs-slow-down.png)

Around November 30, two labs published essays, and both describe slowing down.

**Anthropic.** In "We Must Pace the Frontier, Part 2," dated only November 2026, Dario Amodei writes that Anthropic delayed pretraining its next model "by at least six weeks, from November to January," mainly to improve the security guarding the model's weights and the quality of its alignment. (Pretraining is the long, expensive first stage of building a model. Alignment is the work of making it behave as intended.) He says the delay "was not due to any safety or security incidents," that smaller-scale internal research has not paused, and that Anthropic will extend the delay if it is not satisfied by January. The essay separately says Anthropic recently paused the general release of new frontier models until its misuse classifiers improve, and delayed full internal use of one model. And it starts a small experiment: for the first 14 days after training a model that advances the frontier, Anthropic will not use it for research on improving future models. The essay also asks for laws, including risk assessments, testing and audits, and a waiting period of "perhaps 60 to 90 days initially" before a much more capable model can be used to build the next ([Amodei](https://darioamodei.com/post/we-must-pace-the-frontier-part-2)).

**OpenAI.** In "People must remain in control of the future" (November 30), Sam Altman and Greg Brockman propose two principles: evolving limits on how smart superintelligence becomes relative to people, and a requirement to show that safeguards are in place before passing each capability threshold. OpenAI says perplexity, a measure it calls its closest approximation of model IQ, used alongside other tests, is a promising basis for those thresholds, and that the first threshold should focus on monitorability, meaning whether people can still tell what a model is doing. It says that in September it paused training and evaluation of its most capable models for safety and security work, "at a real competitive cost" ([OpenAI](https://openai.com/index/people-must-remain-in-control-of-the-future/)).

**Why it matters.** Two competitors are saying, in writing, that the pace of the most capable models should be limited by something other than money. **Limits.** Both are the companies' own accounts. Nobody outside has verified the delays, and the legislation Anthropic describes is a proposal, not law.

## How fast is it going? Two labs, two yardsticks

The essays above argue about whether to slow down. A second argument ran alongside them: how would anyone know how fast things are going? OpenAI's essay leans on a measure called perplexity, so it is worth one new idea to follow the dispute.

### OpenAI's yardstick: how well a model predicts text

A language model learns by guessing the next word, over and over. **Perplexity** measures how surprised the model is by text it has never seen. Lower is better: a model that is rarely surprised has learned a lot about how the world is written down.

In a [November 22 post](https://openai.com/index/perplexity-and-intelligence/), OpenAI's chief scientist Jakub Pachocki published this score for the company's models going back to GPT-3.5, measured on OpenAI's own private code. It falls steadily. OpenAI says a model at about 0.76 "started producing groundbreaking results" in mathematics, and it forecasts further "transformative capabilities" as scores approach 0.68 to 0.70, with an "avalanche" of advances "as soon as 2027."

![OpenAI's chart: a dictionary-style definition of perplexity above a line showing the score falling from GPT-3.5 to GPT-6.2 Astra. Lab research, self-reported.](/weekly-screenshots/2026.12.09/perplexity-definition-chart.png)

OpenAI then made a proposal: labs should share this number and agree on limits they commit not to cross.

OpenAI lists the weaknesses itself. Each lab measures on different text, so the numbers cannot be compared across companies. And, in its words, "Perplexity does not directly correspond to a task we care about."

### Anthropic's reply: the score alone does not tell you what a model can do

On [December 4](https://www.anthropic.com/research/measuring-capabilities-pacing-frontier), Anthropic's Jared Kaplan answered with Anthropic's own version of the chart and one argument: "loss alone does not determine capability." (Loss is the same idea as perplexity.)

Anthropic's evidence is that models with nearly the same loss can differ a lot in what they can do. Three Claude models in a row had almost identical loss but scored 130, 133, and 140 on a broad capability index. Much of the improvement came from later training steps that the loss number never sees.

![Anthropic's charts of capability score against pretraining loss for Anthropic and OpenAI models. Models at similar loss sit at different capability levels. Lab research, self-reported.](/weekly-screenshots/2026.12.09/anthropic-eci-vs-pretraining-loss.png)

Anthropic also warned of a side effect. If labs agreed to cap this one score, they might lean harder on other training methods, which it says "may be a more dangerous path." Its counter-proposal is to track several measures and let outside evaluators work inside the labs.

Anthropic's caveats matter too: its comparison is not like for like (its own models at their best internal settings, OpenAI's at public settings), and its capability index is noisy and starting to max out.

**Why this matters to non-specialists:** the two labs agree that progress is fast and that someone should be watching the gauges. They disagree on which gauge. That is a healthier argument than no gauges at all, and it is happening in public.

### An outside review: about 1.9 times faster

Has anyone else checked? In one case, yes. [METR](https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment), an independent evaluation group, reviewed Anthropic's internal data and estimated that the pace of benchmark progress there has sped up by about **1.9 times** since October 2025, and that most of the speed-up comes from AI doing research work.

Take the error bars seriously. METR's range runs from 1.5 to 2.8 times, and it adds: "We would not be surprised if the true acceleration was closer to 1.3x or 3x." It also says Anthropic redacted most of the evidence METR found most informative.

### Two more gauges, both self-reported

- **AI's share of the work.** The [Anthropic Institute](https://www.anthropic.com/institute/measuring-pace-of-ai-development) tracks 542 kinds of research task and rates who does each one. The share where AI takes the lead, with people reviewing, went from under 1% in February to **26% in August**. Nothing yet sits at the top level, where AI works without human review. Anthropic notes that it uses its own models to do the rating.
- **What researchers spend on agents.** [OpenAI reported](https://openai.com/index/research-acceleration-view-inside-openai/), and [Epoch AI charted](https://epoch.ai/data-insights/openai-coding-agent-spending), that its heaviest-using researchers went from about $1,000 a day of coding-agent use in early June to about **$7,000 a day** by mid-August. That is valued at list prices, not OpenAI's real cost. Epoch's comment: "Such rapid growth is probably unsustainable."

![Epoch AI chart of daily coding-agent spending per researcher inside OpenAI, rising from about $1,000 to more than $7,000 a day over summer 2026. Lab self-report charted by Epoch AI.](/weekly-screenshots/2026.12.09/openai-coding-agent-spend.png)

### One sentence to be careful with

A highlighted essay passage went around saying that if you take the doubling at face value and assume it keeps compounding, we "would reach extreme superintelligence within a year." We could not identify the essay. Note what the sentence itself says: the author calls this a **naive** extrapolation. It is arithmetic on an assumption, not a measurement and not a forecast from METR.

## Math: from arithmetic mistakes to checked proofs

Several images this fortnight tell one story when you put them in order.

1. **GPT-4 (released 2023)** gets simple arithmetic wrong on a widely shared slide: it answers 88 for 7 × 4 + 8 × 8, which is 92.
2. **2024:** OpenAI [reports](https://openai.com/index/learning-to-reason-with-llms/) that GPT-4o solved on average 12% (1.8 of 15) of problems on a hard high-school contest exam.
3. **2025:** Google DeepMind's Gemini [scores gold-medal level](https://deepmind.google/discover/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/), 35 of 42 points, at the International Mathematical Olympiad.
4. **First half of 2026:** mathematician Terence Tao's [public record](https://github.com/teorth/erdosproblems/wiki/AI-contributions-to-Erd%C5%91s-problems) lists 17 open problems posed by Paul Erdős where AI contributed to a solution. The page says plainly: "This page is not a benchmark."
5. **September 2026:** Anthropic says a model wrote a [computer-checked proof of Fermat's Last Theorem](https://www.anthropic.com/research/formalizing-fermats-last-theorem) in 11 days. This is known mathematics, proved by people in the 1990s. The achievement is translating it into a form a computer can verify line by line.
6. **September 2026:** OpenAI [claims a new result](https://openai.com/index/navier-stokes-solution/) on the Navier–Stokes equations, which describe how fluids move. It has not been peer reviewed, one preprint disputes whether the computer-checked version matches the written paper, and OpenAI says it does not intend to claim the million-dollar prize. One mathematician's summary: "The most important problem is unsolved."
7. **November 20, 2026:** Levent Alpöge of Anthropic, working with Claude, announced a computer-checked proof of the **Riemann Hypothesis**, a question about prime numbers open since 1859.

![Anthropic graphic of the computer-checked proof of Fermat's Last Theorem, drawn as a branching tree of thousands of connected statements. Lab research.](/weekly-screenshots/2026.12.09/fermat-last-theorem-formalized.png)

The Riemann news landed just before this edition's window. What happened inside it is the checking. The team that maintains Lean, the proof-checking software, [wrote](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/) that it has "full confidence" the proof is correct. On December 4, the Clay Mathematics Institute, which offers the prize, [called it](https://www.claymath.org/news/millennium-prize-problems-update/) "a moment of enormous historic significance." It has not awarded the prize, and it said the work of people actually understanding the proof "will undoubtedly be arduous."

A **computer-checked proof** is worth a sentence. The proof is written in a strict language, and a small, trusted program confirms that every step follows from the last. It can tell you a proof is correct without telling you why it works. The Riemann proof runs to about 17 million lines.

### A viral chart, with fine print

A chart with the caption "open problems in math solved" showed a near-vertical spike in 2026: 333 in total, 149 of them this year. It was made by an X user, not a research group. It starts counting Erdős problems only in late 2025, which exaggerates the spike, and the mathematician who runs the Erdős problem site disputes the count. The direction is real. The exact shape is not established.

![Viral chart of open math problems solved per year since 1880, with a steep spike in 2026. Social chart by an X user; the count is disputed.](/weekly-screenshots/2026.12.09/open-math-problems-solved.png)

### What proof is not

A post attributed to Wharton professor Ethan Mollick listed forecasts made only a month earlier for when the Riemann Hypothesis would fall: one forecasting site said 2035, and Tao reportedly guessed around 2050. We could not confirm the post directly, so treat it as a social claim. The point stands either way: experts' timelines were off by years.

A second passage readers shared pushes back in a useful way. It notes that there is still little evidence AI can **ask** powerful questions or open new fields, and that "the automation of proof alone would not be the end of mathematics." We could not identify its source. It matches what the Clay Institute said: checking that something is true and understanding it are different jobs.

## Open weights: shipped and promised

![Branded slide: "Open weights: shipped and promised." Left: models with published weights. Right: models whose weights are promised. Illustrative framework, not a measurement.](/weekly-screenshots/2026.12.09/slide-06-open-weights.png)

"Open" is a word that now covers a lot. This fortnight showed both ends.

**Shipped.**

- **Amazon Ergo (December 1).** Amazon Frontier Model Research released Ergo, an agentic reasoning model, as open weights under the Amazon Ergo Open-Weights License. Amazon says the license is free and lets you run, fine-tune, modify, redistribute, and build it into commercial products if you follow its acceptable-use policy ([Amazon](https://www.aboutamazon.com/amazon-ergo)).
- **Qwen4-35B-A3B (December 4).** Alibaba's Qwen team released a multimodal model under the Apache-2.0 license, which is a standard permissive license. It has about 35 billion main parameters but only about 3.8 billion active for each token, and a one-million-token context window. (A token is a small chunk of text, roughly three-quarters of a word; "active" parameters are the ones used per token, which is why such models run fast.) Hugging Face says common open-source tools for running models could use it from the first day, in full-size and smaller compressed versions. This is a different model from Qwen4-Max, which is hosted only ([Hugging Face](https://huggingface.co/blog/qwen4)).
- **Ai2 Molmo 3 (December 3).** The Allen Institute for AI released two models, with about 4 billion and 8 billion parameters, along with weights, data, and code. Ai2 says Molmo 3 beats Gemini 4 Argon and GPT-6 Astra on predicting depth and surface direction from a pointed-at spot in an image. That is Ai2's own evaluation ([Ai2](https://allenai.org/blog/molmo3)).

**Promised.**

- **GLM-5.4 (Z.ai).** Z.ai announced the model on November 23, before this window. Its page says the company "plan[s] to open-source the model weights responsibly after completing necessary safety hardening." We did not find the weights ([Z.ai](https://z.ai/blog/glm-5.4)).
- **Mistral Crash Dynamics (December 3).** An early-preview physics model that predicts how a car front deforms in a crash. Mistral says weights come in January 2027, and that it is not a replacement for physical tests ([Mistral](https://mistral.ai/news/mistral-crash-dynamics/)).
- **NVIDIA Nemotron 4 Super.** NVIDIA announced the Nemotron 4 family on December 1 and says Super is "coming early 2027" ([NVIDIA](https://nvidianews.nvidia.com/news/nvidia-open-models-advance-frontier-for-enterprises-and-industries)).

**A five-question checklist before you trust an "open" model:**

1. Can you download the weights today?
2. What license, and what does the use policy forbid?
3. Is there an instruction-tuned version, one built to follow your requests?
4. Which tools can run it on day one?
5. Who ran the benchmark: the maker, or someone independent?

### How Amazon Ergo compares, by Amazon's own page

![Branded bar chart. Second among the models Amazon shows below; fourth of 11 on Terminal-Bench Science, which is not charted. Amazon Ergo's scores on DeepSWE (Amazon's runs, vendor-reported) and AutomationBench-AA (independently run leaderboard), top five models each. Data from Amazon's page.](/weekly-screenshots/2026.12.09/slide-07-amazon-ergo.png)

Amazon's page ranks Ergo second of the models it shows on two agent tests, and fourth of 11 on a third. (Most scores are pass@1, the share of tasks solved on the first try. AA stands for Artificial Analysis, the independent firm that runs the AutomationBench-AA leaderboard.) On DeepSWE, which Amazon ran itself, Kimi K3.1 Pro scores 77.9, Ergo 74.2, Opus 5.5 71.3, and GPT-6 Astra 71.2. On AutomationBench-AA, a leaderboard Amazon marks as independently run, Kimi scores 73.3, Ergo 70.0, Opus 5.5 69.5, and GPT-6 Astra 68.5. On Terminal-Bench Science 0.1, GPT-6 Astra scores 67.9, Opus 5.5 61.2, Kimi 35.7, and Ergo 21.3. On FMR-Bench, a held-out set of real tasks from Amazon's own businesses whose data was kept out of training, Ergo scores 65.4, well behind Opus 5.5 (85.3) and GPT-6 Astra (80.8) but ahead of the previous-generation GPT-5.5 (55.3) and Opus 4.8 (40.8). Amazon also says Ergo ranks first among U.S. open-weights models on all seven coding benchmarks it reports. The rivals' numbers here are what Amazon's page shows, and most of the rows are Amazon's own runs. Only rows marked with a dagger on Amazon's page come from independent leaderboards.

## Three scoreboards

A **benchmark** is a standard test given to many models so they can be compared. Three independent boards made news.

### LiveBench 2.0: Gemini 4 Neon leads

[LiveBench](https://livebench.ai) keeps its scored tasks private so models cannot memorize the answers. Its [2.0 version](https://blog.abacus.ai/blog/2026/11/06/livebench-2-0), run by Abacus.AI, tests seven kinds of work, including long agent tasks, coding, design, browsing, and research. **Gemini 4 Neon scored 87.4**, ahead of Claude Fable 5.2 and GPT-6.2 Astra, tied at 84.9.

That fits what we reported last edition: Neon is Google's middle model, priced at $3 / $15, and on a separate Artificial Analysis chart it cost about a quarter of what Fable 5.2 did per finished task. We could not confirm the cost column in the LiveBench screenshot on a primary source, so we are not quoting it.

### Coding agents: a router takes first place

On the [Artificial Analysis Coding Agent Index](https://artificialanalysis.ai/agents/coding-agents), the top spot went to something that is not a model at all. **GitHub Copilot Fusion** scored 60, one point ahead of Gemini 4 Neon in Google's Antigravity tool (59) and two ahead of Claude Fable 5.2 in Claude Code and Devin Fusion (58 each).

[Copilot Fusion](https://github.blog/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/) is a **router**. You pick "Fusion," and GitHub chooses one or several models from different companies for each task. It also cost less: about **$4 per task**, against roughly $9 for Devin Fusion and $12 to $15 for the top Claude settings. Those are pay-per-use prices, not subscription prices.

![Artificial Analysis Coding Agent Index bar chart, with Copilot Fusion first at 60, and a second chart of score against cost per task. Independent benchmark.](/weekly-screenshots/2026.12.09/aa-coding-agent-index.png)

The takeaway for buyers: the tool wrapped around a model now matters as much as the model. The leaders are within two points of each other, which is close enough that the ranking could change with the next update.

### A new safety index

Artificial Analysis also launched a [Safety Index](https://artificialanalysis.ai/articles/artificial-analysis-safety-index) on December 1, covering 56 models. It sends each model requests that nearly everyone agrees are harmful (building weapons, attacking computers, harming children, self-harm) and counts how often the request is refused. It also checks that models still answer harmless questions. Claude Fable 5.2 ranked first at launch.

The chart readers sent us shows something easy to miss: **a refusal can happen in two places.** Sometimes the model itself says no. Sometimes the company's system blocks the request before the model sees it, or quietly hands it to a different model. Artificial Analysis counts both as refusals. For Google's and Anthropic's models, it says, a large share of harmful requests never reached the model.

We could not confirm the exact percentages in that screenshot on Artificial Analysis's site, so treat the specific figures as unverified. The firm also notes that no model had both the highest refusal rate for harmful requests and the highest answer rate for harmless ones.

## Agents get a calendar and a team

![Branded slide: "Agents get a calendar and a team." Left: OpenAI dots, a proactive assistant. Right: Cursor's @Build, a team agent with an identity. Illustrative framework, not a screenshot.](/weekly-screenshots/2026.12.09/slide-08-agents-calendar-team.png)

Last edition's thread was AI as a teammate. This fortnight, two products answered the next question: when an agent acts, who is it acting as?

**Dots.** On December 2, OpenAI brought dots to ChatGPT Plus worldwide and expanded availability to the European Economic Area, the UK, and Switzerland. Dots are available on Plus, Pro, Business Standard, and Business Premium, and are on by default for ChatGPT Enterprise. OpenAI describes them as proactive personal assistants that take on ongoing responsibilities and "find ways to help before you ask." Its examples include catching a bill increase, watching for a price drop, and tracking promises you made to prospects. In its refund example, the dot asks for approval before starting a request ([OpenAI](https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/)). The page also carries customer quotes; those are testimonials, not evidence.

**Cursor's multiplayer agents.** On December 7, Cursor's changelog says its cloud agents are now "built for multiplayer teamwork and steering by default." Mention `@Build` in a channel, thread, or pull request, and teammates can add context or steer the agent as it works. On shared surfaces like Slack, Microsoft Teams, Linear, GitHub, and Jira, agents run under a team-owned service account, and personal secrets, files, and skills are not loaded. Each steering teammate's auth, attribution, and billing is used for the work they steer. The changelog's own wording is "Working with Grok Build in Slack." Cursor's @Build is a separate product from xAI's Grok Bot, the Grok model, and Cursor Origin ([Cursor changelog](https://cursor.com/changelog)).

**Why it matters.** An assistant that acts without being asked needs clear rules about permission, and an agent that many people steer needs a clear account for who approved what. **Limits.** Both descriptions are the companies' own; we have not tested either product.

### Three tools you can try

**Hermes Agent 1.0.** Nous Research shipped [version 1.0](https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.0) of its open-source agent on December 8. An agent is software that uses an AI model to carry out multi-step tasks on your computer. The release notes count about 22,000 code changes since version 0.23. Setup is now one question, and the free model needs no account. One caution from the notes themselves: the release shipped with some automated tests waived.

**ChatGPT for real estate.** OpenAI's [December 8 release notes](https://help.openai.com/en/articles/6825453-chatgpt-release-notes) add a "Real Estate Agent" toolkit: listing and marketing drafts, property comparisons, deadline tracking, and client follow-ups. It is for Plus, Pro, and Business plans on web and desktop. The partner apps named in OpenAI's social post (including DocuSign and Follow Up Boss) need their own connections.

**A Claude Code tip that is already the default.** A popular post advised Claude Code users to shrink the "auto-compact" window from 967,000 tokens to 400,000. Compacting is when the tool summarizes a long conversation to free up room; doing it earlier can keep the model sharper. We checked [Anthropic's documentation](https://code.claude.com/docs/en/model-config#set-the-auto-compact-window): the advice is sound, but on current versions **400,000 is already the default**. If you updated recently, you have nothing to change.

## Voice: Gemini 4 Live talks back in under half a second

![Branded slide: "Gemini 4 Live: voice, faster." Four figures from Google: 0.39 seconds, 70+ languages, 2,000+ voices, and December 10 for eyewear. Vendor-reported.](/weekly-screenshots/2026.12.09/slide-10-gemini-live.png)

Google released [Gemini 4 Live and Gemini 4 Live Translate](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/) on December 2. Both are **speech-to-speech** models: you talk, and the model answers in a voice, without first turning everything into text.

**Gemini 4 Live** is the conversation model. It is in the Gemini app now and is rolling out to Search Live. Google says it will also power smart glasses that go on sale December 10. The number Google leads with is speed: the model starts speaking **0.39 seconds** after you stop, about the length of a natural pause between two people. Google says that is more than three times faster than Gemini 3.8 Live.

![Google chart of voice models, with reasoning score on one axis and time to first audio on the other. Gemini 4 Live sits at the fast end. Vendor chart using Artificial Analysis data.](/weekly-screenshots/2026.12.09/gemini-4-live-reasoning-vs-speed.png)

**Gemini 4 Live Translate** does live interpretation. It works in the Google Translate app on Android and iPhone with any headphones, covers more than 70 languages, and is in Google Meet for eligible subscribers.

Read Google's translation table closely, because it shows a trade-off rather than a clean win. On Google's own test, Alibaba's Qwen 3.8 LiveTranslate scored slightly **higher** on translation quality (0.66 against 0.64). Google's advantage is the wait: it starts speaking after **1.83 seconds**, against 3.41 for Qwen and 6.23 for OpenAI's GPT-Live-1. In a live conversation, a four-second difference is the gap between talking and taking turns.

![Google table comparing live translation models. Gemini 4 Live Translate scores 0.64 on quality with a 1.83-second start; Qwen 3.8 LiveTranslate scores 0.66 with a 3.41-second start. Vendor benchmark.](/weekly-screenshots/2026.12.09/gemini-4-live-translate-table.png)

**Who measured it?** Google ran the translation test itself. The speed and reasoning figures for Gemini 4 Live come from Artificial Analysis, an independent benchmarking firm, and Google reproduced them.

**Has anyone else checked?** Artificial Analysis keeps its own [Speech to Speech Index](https://artificialanalysis.ai/speech-to-speech). On the board we captured, Gemini 4 Live ranked **fourth** at 83.4, behind two models from the startup Phonic and xAI's Grok Voice 3.0 (86.9). That board changes often, and the scores had already shifted when we rechecked it. The lesson is that "fastest" and "best overall" are different claims.

Developers get more than 2,000 preset voices. All audio from these models carries SynthID, Google's inaudible watermark for AI-generated sound. These are different from the Neon and Hydrogen text models we covered last time.

## Compute and energy

**The largest known AI data center.** [Epoch AI](https://epoch.ai/data/ai-data-centers), which estimates data center size from satellite images and permits, puts xAI's Colossus 2, in the Memphis area, at about **1,246 megawatts**, ahead of an Amazon site used by Anthropic (1,037) and OpenAI's Stargate site in Abilene (824). That is roughly the average electricity use of a million U.S. homes. Epoch says its estimates are usually right within a factor of 1.4.

![Chart of the three largest known AI data centers by power: Colossus 2 at 1,246 megawatts, Amazon New Carlisle at 1,037, and Stargate Abilene at 824. Estimates from Epoch AI.](/weekly-screenshots/2026.12.09/colossus-2-largest-data-center.png)

A second chart claimed Colossus 2 would "pass the entire EU's AI capacity within 30 days." Check the parts. The European figure, about 2.1 gigawatts, comes from the think tank [Bruegel](https://www.bruegel.org/policy-brief/how-can-europe-address-its-pressing-ai-compute-infrastructure-shortfall), which says it is probably an undercount. The 2.5-gigawatt figure for Colossus is other people's arithmetic on a remark by Elon Musk that the site would roughly double in about a month. It is a projection of a promise. Epoch's own projection is about 1,500 megawatts by February.

**Solar.** A chart said China added nearly five times as much solar capacity as the U.S. this year. That holds up. U.S. government data from the [EIA](https://www.eia.gov/electricity/monthly/epm_table_grapher.php?t=table_6_01) shows 22.2 gigawatts added from January through September. China's energy agency reports about 111. The chart's bottom row, comparing total electricity generated, is about all power sources, not solar, and we could not confirm it.

**The cost of computing.** A chart titled "Cost of computation: ~18 orders of magnitude in 80 years" has no source we could find. A published estimate from AI Impacts is closer to 14 orders of magnitude over 74 years. Both say the same thing in plain terms: computing has become trillions of times cheaper. The specific number on the chart is unsourced.

## Adoption and money

**How many people use AI.** A conference slide titled "The shift is real, and it's accelerating" showed three figures. We traced each one. "1M+ people signing up for Claude every day" was said by an Anthropic executive in March, so it is nine months old and counts sign-ups, not regular users. "1.2B weekly ChatGPT users" is reported from OpenAI's fall developer event. "2.5B monthly users" of Google's AI Overviews counts people who saw an AI summary in search, whether or not they wanted one. All three are company-reported, and they measure three different things.

**Agents that shop.** "Agentic commerce" means an AI agent makes a purchase for you. Stripe economist Ernie Tedeschi [published data](https://x.com/ernietedeschi/status/2123852064027471901) on November 20 showing purchases through Stripe's Link service running at about **80 times** their September 1 level. Travel made up 43% and retail 34%. Black Friday was the busiest day yet for agent purchases, and by December 1 Stripe put the multiple at 115.

![Stripe chart of how likely customers are to make another agent purchase, rising from 56% after the first purchase to 78% after the ninth. Company data from Stripe.](/weekly-screenshots/2026.12.09/stripe-agentic-repeat-purchases.png)

The more telling chart is about habit. Of people who let an agent buy something once, **56% did it again**, and of those who reached nine purchases, 78% made a tenth. Compared with what? With almost nothing: these are multiples of a very small starting point, Stripe gave no dollar totals in the chart, and it is one company's data.

**A record month on Steam.** Steam, the largest PC game store, saw **5,253 new games** in November, the most in any month, [Notebookcheck reported](https://www.notebookcheck.net/Steam-saw-over-5-000-new-game-releases-in-November-more-than-in-any-previous-month-and-over-half-disclosed-AI-usage.1464611.0.html). That is about three times last year's monthly average. More than half (53%) disclosed using generative AI. The viral chart implied AI coding tools caused the surge. No source we found shows that, and disclosure covers art and voices as well as code.

![Chart of new games released on Steam per month, with November 2026 at a record 5,253 against a 2025 average of 1,764. Social chart; the count is confirmed by Notebookcheck.](/weekly-screenshots/2026.12.09/steam-games-per-month.png)

**Phone agents.** Two slides from a sponsored video argued that AI should answer business phones. One said 44% of business calls go unanswered. The underlying [Invoca report](https://www.invoca.com/blog/5-insights-60-million-phone-conversations) says 56% of calls to its own customers are answered by a person; the 44% is what is left over, and it describes Invoca's customers, not all businesses. The "78% gave up on a business after a missed call" figure comes from a different company's survey. Small businesses do miss calls. The exact numbers come from companies that sell call software.

**Learning to use it.** Two images make the same point from different directions. Creator Riley Brown's video ["How Smart People Use AI in 2027"](https://www.youtube.com/watch?v=bkPkPmwCaU0) walks through nine uses, such as giving agents their own computer and having one AI check another's work. A separate graphic shows a rough sketch and a detailed drawing of the same building, captioned "AI is a tool, you must develop the skill." Both are opinion, and both are fair: the tools reward practice.

**A hedge fund's shrinking filing.** A widely shared post told the story of Situational Awareness, an AI-focused fund run by former OpenAI researcher Leopold Aschenbrenner. The verifiable part is in SEC filings. Large funds must report their U.S. stock holdings each quarter on a form called a 13F. The fund reported $20.2 billion at the end of June and **$1.58 billion** at the end of September. Reuters [reported](https://finance.yahoo.com/markets/stocks/articles/citadel-buys-most-situationals-stock-180422112.html) in July that the fund sold most of its stock portfolio to Citadel. A 13F shows only certain holdings on one day, so the drop is not the fund's investment return. The post's own timeline is in the slides, labeled as unverified: its other claims, including a $45 billion peak, are not confirmed, and we have left out its personal details.

## Robotaxis and Tesla: a new service, a freeway pause, and a company's own numbers

![Branded slide: "A new robotaxi service, and a freeway pause." Left: Motional in Las Vegas. Right: Waymo's freeway pause. Illustrative framework, not a screenshot.](/weekly-screenshots/2026.12.09/slide-09-robotaxis.png)

**Motional, December 2.** Motional says its robotaxis are now fully driverless and commercial on Uber in Las Vegas, with all-electric IONIQ 5 vehicles and no extra cost when you are matched on UberX, Uber Electric, Uber Comfort, or Uber Comfort Electric in active service areas. Riders are notified and can switch to a non-driverless ride. Motional says it has driven more than a million autonomous miles in Las Vegas, which is its own figure, and ran a supervised pilot with Uber from 2022. The release gives no fleet size, hours, or full service map ([Motional](https://motional.com/news/motional-robotaxis-now-fully-driverless-uber-las-vegas)).

**Waymo's freeway pause.** California's Department of Motor Vehicles (DMV) restricted Waymo on freeways in mid-November, and the news broke on November 17, before this window; the order followed incidents including cars entering a construction zone and one trying to pass police conducting a traffic break ([LA Times](https://www.latimes.com/business/story/2026-11-17/california-dmv-bars-waymo-from-driving-on-freeways); [AP](https://apnews.com/article/waymo-driverless-vehicle-california-freeway-ban-37bcd5371a4699a1850b7666b271946b)). Waymo then paused freeway rides across its markets. In-window, a December 1 report says the pause continued, and that the DMV needs "sufficient evidence" that Waymo's cars can safely handle construction zones, emergency vehicles, and similar situations before it will review a return ([Annenberg Media](https://www.uscannenbergmedia.com/2026/12/01/waymo-suspends-its-vehicles-from-operating-on-us-freeways/)).

**Tesla, by its own numbers.** A Tesla slide showed three numbers: 19 countries, "7x safer than a human driver when engaged," and more than 18 billion miles. They match Tesla's own website. The safety figure is Tesla comparing its data with an estimated U.S. average, and outside critics dispute the method. Two updates to last edition: FSD remains **supervised**, meaning the driver must watch the road, and version 15 was **not** in wide release as of December 8. The newest build was still limited to certain Model Y cars in the U.S., according to Tesla-watching outlets. A separate viral post contrasted the car's 2020 screen (dots and lines) with the 2026 screen (a video-game-like view). It is a fair picture of how the display changed. It is not a safety measurement.


**Why it matters.** One company opened a new service, and another paused freeway rides after a regulator's action. **Limits.** Neither source offers safety statistics, so this is not a comparison of which service is safer.

## Space and a dwarf-planet candidate

**SpaceX.** A chart from [Flight Atlas](https://flightatlas.org/data) claims SpaceX has launched more mass to orbit in 20 years than the rest of the U.S. has since 1957. The data comes from a respected public catalog. The claim holds only if you do not count the Space Shuttle orbiters themselves as payload, which is a reasonable choice but a choice.

**A dwarf-planet candidate.** On December 8, [Anthropic published](https://www.anthropic.com/research/new-dwarf-planet-hidden-in-public-data) an account by Nolan Koblischke, an astrophysics PhD student at the University of Toronto. He asked Claude Fable 5.2 to search public telescope archives. It wrote its own software to stack faint images and found a distant object in just under five hours. The object, TESS TNO-2, is estimated at 700 to 900 kilometers across, about a third of Pluto's width.

![Anthropic graphic of TESS TNO-2: a faint dot in a telescope image, its orbit drawn beyond Neptune and Pluto, and a size comparison with Pluto. Lab post about a candidate object.](/weekly-screenshots/2026.12.09/claude-dwarf-planet-candidate.png)

Two caveats keep this honest. It is a **candidate**: the measurements have been submitted, and no official designation has been reported. And an MIT team led by Te Han found the same object independently, without AI leading the search, and published first on November 16. This is a parallel discovery, and a good example of AI doing real science with public data.

## Colorado watch

This is a status box, not legal advice, and it relies on law-firm summaries because we have not checked the state's own filings. A Colorado law on automated decision tools, SB 26-189, takes effect January 1, 2027. As of Hoog Law's November 30 update, the Attorney General had adopted final rules on November 19 (before this window); they take effect 20 days after publication in the Colorado Register, which had not yet happened. Separately, a stipulated federal court order in the xAI lawsuit against the Attorney General bars the Attorney General from initiating enforcement "for conduct occurring on or before 14 days after the court rules on xAI’s motion for a preliminary injunction," which Hoog says is due within 28 days after the rules were adopted ([Hoog Law, updated November 30](https://hooglaw.com/ai-compliance/colorado-ai-law-enforcement-stay-final-rules.html)). That firm advises that the order limits when the state can act, not what the law requires, so businesses should still prepare. If you use AI to screen hires, loans, or similar decisions, ask a lawyer.

## The long view

Readers also sent three charts from a dark-themed dashboard: extreme poverty falling as world income rises, electric car sales climbing, and the cost of reading a human genome dropping faster than computer chips improved. The broad trends are well documented by groups like the World Bank and the U.S. genome institute. We could not find who made these particular charts or check their exact figures, so they appear in the slides labeled "unverified." They are a useful reminder that fast change is not new, and that it usually looks obvious only afterward.

One last image is a joke: a cigarette-style pack with the Claude logo and the warning "AI is dangerous." It is fan-made satire, not an Anthropic product.

## Names that are easy to mix up

- **Gemini 4 Live** talks with you. **Gemini 4 Live Translate** interprets between languages. **Gemini 4 Neon** is the text model from last edition.
- **Perplexity** the measurement (how surprised a model is by text) has nothing to do with **Perplexity** the search company.
- **Loss**, **pretraining loss**, and **log-perplexity** are the same idea in this debate. Lower is better.
- **Copilot Fusion** and **Devin Fusion** are different products from different companies. Both route work to several models.
- **Dots** (OpenAI's proactive assistants) and **Cursor's @Build** (a team coding agent) are unrelated products.
- **Hermes Agent** (software from Nous Research) is not a model. It runs models.
- **Fermat's Last Theorem** was computer-checked (old math, newly verified). The **Riemann Hypothesis** proof is new math. The **Navier–Stokes** claim is new and unreviewed.
- **Post-quantum** encryption runs on ordinary computers. It is called that because it is designed to survive future quantum computers.
- **Megawatt and gigawatt:** 1,000 megawatts is one gigawatt.

## Key dates

- **Nov 20:** Riemann Hypothesis proof announced (just before this window)
- **Nov 22:** OpenAI publishes "Perplexity and Intelligence"
- **Nov 30:** Anthropic's lattice papers; essays from Anthropic and OpenAI on slowing down
- **Dec 1:** Amazon Ergo released; Artificial Analysis launches its Safety Index
- **Dec 2:** NSA advisory on post-quantum cryptography; Gemini 4 Live; dots expand; Motional launches in Las Vegas
- **Dec 3:** NIST statement on its post-quantum standards
- **Dec 4:** Anthropic's reply on measuring capability; Clay Institute statement on the Riemann proof
- **Dec 5:** Anthropic and OpenAI joint statement on cryptography
- **Dec 8:** Hermes Agent 1.0; ChatGPT real estate tools; dwarf-planet candidate announced
- **Dec 10:** Google says eyewear with Gemini 4 Live goes on shelves
- **Jan 1, 2027:** Colorado's SB 26-189 takes effect
- **Early Feb 2027:** Let's Encrypt plans quantum-resistant certificates
- **Mar 15, 2027:** Chrome plans to stop trusting one older kind of certificate key

## Takeaways

1. **Start your cryptography list now.** NSA and NIST both say to speed up the move to post-quantum cryptography. Know which vendors and devices hold your sensitive data, ask about their plans, and keep software updated.
2. **Ask the five open-weights questions before you build on a model.** "Open" can mean a free download under a permissive license, or a promise for later. Check which one you have.
3. **Decide who an agent acts as.** Before you let a proactive assistant or team agent act, set whose account it uses, what it must ask about first, and who reviews the result.
4. **Ask three questions of any big number.** Who measured it, compared with what, and has anyone else checked? Most of this fortnight's biggest numbers were self-reported.
5. **The labs agree progress is fast and disagree on the gauge.** OpenAI favors one training score. Anthropic says that score misses too much. The one outside review, from METR, says about 1.9 times faster, with wide error bars.
6. **In math, checking got automated before understanding did.** A computer can now confirm a proof no person has fully read.
7. **Viral charts are usually right about direction and wrong about precision.** Solar, Steam, and math all checked out in outline and wobbled in the details.

## The briefing in eleven slides

{{slideshow:slowing-down-shipping-on}}

## The fortnight in images

Every image readers sent this fortnight, one idea per slide, with its evidence label in the corner. [Download "How fast is this going?" (PDF)](/documents/2026.12.09/how-fast-is-this-going.pdf)

![Cover slide: How fast is this going?](/weekly-screenshots/2026.12.09/how-fast-is-this-going-01-cover.jpg)
![Gemini 4 Live answers in 0.39 seconds. Google chart of voice models by reasoning score and time to first audio, with Gemini 4 Live fastest.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-02-gemini-4-live-reasoning-vs-speed.jpg)
![Voice models: Gemini 4 Live ranks fourth. Artificial Analysis Speech to Speech Index bar chart with Phonic models first and Gemini 4 Live fourth.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-03-aa-speech-to-speech-index.jpg)
![Live Translate starts speaking in 1.8 seconds. Google table comparing live translation models on quality score and seconds before speech starts.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-04-gemini-4-live-translate-table.jpg)
![Translation: similar quality, less waiting. Google scatter chart of translation quality against the wait before speech starts.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-05-gemini-4-live-translate-quality-vs-wait.jpg)
![LiveBench 2.0: Gemini 4 Neon leads. LiveBench 2.0 leaderboard with Gemini 4 Neon first, ahead of Claude Fable 5.2 and GPT-6.2 Astra.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-06-livebench-2-leaderboard.jpg)
![Gemini 4 Neon: Google's own scorecard. Google benchmark table for Gemini 4 Neon against other models.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-07-gemini-4-neon-benchmark-table.jpg)
![Neon: about a quarter of Fable's cost per task. Artificial Analysis chart of Intelligence Index against cost per task.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-08-neon-intelligence-vs-cost-per-task.jpg)
![Coding agents: a model router takes first. Artificial Analysis Coding Agent Index with Copilot Fusion at 60, ahead of Gemini 4 Neon, Claude Fable 5.2 and Devin Fusion.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-09-aa-coding-agent-index.jpg)
![Who blocks harmful requests, and where. Artificial Analysis Safety Index chart of harmful requests blocked by the provider and refused by the model.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-10-aa-safety-index-api-refusals.jpg)
![Hermes Agent reaches 1.0. Nous Research announcement of Hermes Agent 1.0.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-11-hermes-agent-1-0.jpg)
![ChatGPT adds a real-estate toolkit. OpenAI announcement of ChatGPT for Real Estate with partner apps.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-12-chatgpt-for-real-estate.jpg)
![A Claude Code tip that is already the default. Social post recommending a 400k auto-compact setting in Claude Code.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-13-claude-code-auto-compact-tip.jpg)
![OpenAI's yardstick: how well it predicts text. OpenAI chart of log-perplexity falling across its models over time.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-14-perplexity-definition-chart.jpg)
![The score keeps falling. Lower is better.. Chart of pretraining loss over time for frontier models.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-15-pretraining-loss-over-time.jpg)
![Anthropic's reply: measure capability too. Anthropic chart of capability index scores over time for Anthropic and OpenAI models.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-16-anthropic-openai-eci-over-time.jpg)
![Same loss, different capability. Anthropic chart of capability index against pretraining loss.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-17-anthropic-eci-vs-pretraining-loss.jpg)
![METR: progress sped up about 1.9x. METR chart of the rate of benchmark progress at Anthropic before and after October 2025.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-18-anthropic-rate-of-ai-progress.jpg)
![AI now leads a quarter of Anthropic's R&D tasks. Anthropic Institute chart of the share of research task categories where AI takes the lead.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-19-claude-share-anthropic-rd.jpg)
![OpenAI's heaviest users: $7,000 a day on agents. Epoch AI chart of daily coding-agent spending per OpenAI researcher.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-20-openai-coding-agent-spend.jpg)
![One writer's forecast. Not a measurement.. Highlighted essay passage extrapolating to superintelligence within a year.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-21-superintelligence-within-a-year-quote.jpg)
![Then: GPT-4 gets arithmetic wrong. Slide showing GPT-4 making an arithmetic mistake.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-22-gpt-4-arithmetic-error.jpg)
![2024: GPT-4o solves 12% of a contest exam. OpenAI text saying GPT-4o solved on average 12 percent of 2024 AIME problems.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-23-gpt-4o-aime.jpg)
![2025: gold at the Math Olympiad. Google DeepMind announcement of a gold-medal score at the International Mathematical Olympiad.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-24-gemini-imo-gold.jpg)
![2026: open Erdős problems start to fall. Chart of Erdős problems with AI contributions in 2026.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-25-erdos-problems-solved-by-ai.jpg)
![Fermat's Last Theorem, checked by computer. Anthropic graphic on formalizing Fermat's Last Theorem in Lean.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-26-fermat-last-theorem-formalized.jpg)
![A fluid-equation result, still unreviewed. OpenAI announcement of a Navier–Stokes result.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-27-openai-navier-stokes.jpg)
![A viral count. Read the fine print.. Viral chart of open math problems solved per year with a spike in 2026.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-28-open-math-problems-solved.jpg)
![After the Riemann proof: what comes next?. Social post reacting to the Riemann Hypothesis proof.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-29-mollick-riemann-predictions.jpg)
![Proof is not all of mathematics. Essay passage saying the automation of proof is not the end of mathematics.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-30-automation-of-proof-quote.jpg)
![The fear: flaws found faster than fixed. Meme diagram of an AI security doom loop.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-31-ai-security-doom-loop.jpg)
![A viral post. Not confirmed.. Social post about AI and cryptography.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-32-roon-cryptography-post.jpg)
![X Money says its connections are quantum-ready. X Money post describing post-quantum encryption for connections.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-33-x-money-post-quantum.jpg)
![A proposal to quantum-proof Bitcoin. Abstract of a paper proposing quantum-safe Bitcoin transactions.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-34-quantum-safe-bitcoin-abstract.jpg)
![Largest known AI data center: 1.2 gigawatts. Epoch AI chart of the largest AI data centers by power, led by Colossus 2.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-35-colossus-2-largest-data-center.jpg)
![One site against all of Europe's AI compute. Chart comparing Colossus 2 with European AI compute capacity.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-36-colossus-2-vs-eu-capacity.jpg)
![Solar added this year: China 111 GW, U.S. 22. Chart comparing solar capacity added in China and the United States.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-37-china-us-solar-capacity.jpg)
![Computing keeps getting cheaper. Chart of the falling cost of computation over about 80 years.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-38-cost-of-computation.jpg)
![How many people use AI now. Talk slide listing AI user counts reported by companies.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-39-shift-is-real-users.jpg)
![Agents are starting to act for people. Talk slide listing agent adoption figures.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-40-shift-is-real-agents.jpg)
![Purchases by AI agents: 80x since September. Stripe chart of growth in purchases made through AI agents.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-41-stripe-agentic-commerce-growth.jpg)
![Most agent shoppers buy again. Stripe chart of repeat purchase rates for agent-made purchases.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-42-stripe-agentic-repeat-purchases.jpg)
![A record 5,253 new games on Steam. Chart of new Steam games released per month, peaking in November 2026.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-43-steam-games-per-month.jpg)
![Many business calls go unanswered. Video slide about the share of business phone calls that go unanswered.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-44-business-calls-unanswered.jpg)
![Where phone agents are being tried. Video slide listing four moments where voice AI is used.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-45-voice-ai-four-moments.jpg)
![One popular guide: nine ways to use agents. Thumbnail of the video How Smart People Use AI in 2027.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-46-how-smart-people-use-ai-2027.jpg)
![AI is a tool. Using it well is a skill.. Graphic saying AI is a tool and using it is a skill.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-47-ai-is-a-tool-skill.jpg)
![One fund's rise and fall, as a viral post tells it. Social post timeline of Leopold Aschenbrenner and the Situational Awareness fund, from a $225 million launch to a 92 percent drop in its reported book.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-48-situational-awareness-timeline-post.jpg)
![An AI hedge fund reports $1.6 billion. Table of Situational Awareness LP's nine largest reported positions.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-49-situational-awareness-13f-top-positions.jpg)
![Tesla's FSD numbers are Tesla's own. Tesla slide: 19 countries, 7x safer, more than 18 billion miles.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-50-tesla-fsd-countries-safety-miles.jpg)
![What the car shows you: 2020 and 2026. Social post comparing Tesla driving visualizations from 2020 and 2026.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-51-tesla-fsd-2020-vs-2026.jpg)
![Who lifts the world's mass to orbit. Flight Atlas chart of payload mass launched to orbit by provider.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-52-spacex-payload-to-orbit.jpg)
![Claude helps find a dwarf-planet candidate. Anthropic card about a dwarf-planet candidate found in public telescope data.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-53-claude-dwarf-planet-candidate.jpg)
![Extreme poverty: the long decline. Chart of extreme poverty falling as world GDP rises.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-54-extreme-poverty-gdp.jpg)
![Electric cars: the adoption curve. Chart of electric vehicle adoption over time.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-55-ev-adoption.jpg)
![Reading a genome keeps getting cheaper. Chart of the falling cost of sequencing a human genome.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-56-genome-sequencing-cost.jpg)
![A joke package, not a product. Satirical cigarette-style pack with a Claude logo and a warning label.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-57-claude-warning-pack-art.jpg)
![Closing slide: three questions for any big number.](/weekly-screenshots/2026.12.09/how-fast-is-this-going-58-three-questions.jpg)

## Bonus Slides

More reader images, grouped by topic: new models, AI tools, a machine check of U.S. federal law, and where people and computing power stand. Each slide carries its evidence label. [Download "Bonus Slides" (PDF)](/documents/2026.12.09/bonus-slides.pdf)

![Cover slide: Bonus Slides](/weekly-screenshots/2026.12.09/bonus-slides-01-cover.jpg)
![Meta's Muse Ember 1.1: smarter for less. Meta chart of Artificial Analysis Intelligence Index against cost per task, with Muse Ember 1.1 highest at the lowest cost.](/weekly-screenshots/2026.12.09/bonus-slides-02-muse-ember-1-1-intelligence-vs-cost.jpg)
![Muse Ember 1.1: Meta's own scorecard. Meta benchmark table comparing Muse Ember 1.1 with Muse Ember 1.0, Claude Haiku 5.5 and GPT-6 Luna.](/weekly-screenshots/2026.12.09/bonus-slides-03-muse-ember-1-1-benchmark-table.jpg)
![Qwen4 35B: beats Opus 4.8 on agent work. Slide saying Qwen4 35B beats Claude Opus 4.8 on AutomationBench, 57.9 to 45.6 percent, and wins 6 of 10 head-to-head tests.](/weekly-screenshots/2026.12.09/bonus-slides-04-qwen4-beats-opus-4-8.jpg)
![Top model under 150B, at $0.55 a task. Slide saying Artificial Analysis ranks Qwen4 35B first among models under 150 billion parameters, using 3 billion per token.](/weekly-screenshots/2026.12.09/bonus-slides-05-qwen4-top-under-150b.jpg)
![Qwen4 35B against its own family. Qwen benchmark charts comparing Qwen4 35B with Qwen3.8 Flash Next, Qwen3.8 27B and Inkling2 Mini.](/weekly-screenshots/2026.12.09/bonus-slides-06-qwen4-benchmark-grid.jpg)
![A copy with its refusals stripped out. Chart from a third-party modified Qwen4 model claiming it complies with 95 percent of requests the original refused.](/weekly-screenshots/2026.12.09/bonus-slides-07-qwen4-obliterated.jpg)
![Nano Banana 3: images with editable layers. Google post introducing Nano Banana 3 with editable SVG layers, transparent backgrounds and color and font control.](/weekly-screenshots/2026.12.09/bonus-slides-08-nano-banana-3.jpg)
![What a $200 Gemini plan bundles. Social post listing what a $200 Gemini plan includes: YouTube Premium, Nano Banana and cloud credits, and 20 TB of storage.](/weekly-screenshots/2026.12.09/bonus-slides-09-gemini-neon-plan-bundle.jpg)
![AI music: ACE Music v1 wins blind votes. Artificial Analysis leaderboard of AI music models from blind votes, led by ACE Music v1 and Suno v6.](/weekly-screenshots/2026.12.09/bonus-slides-10-aa-music-vocal-arena.jpg)
![Claude Code: up to 59% less memory. Chart of Claude Code median memory and CPU use falling 40 to 59 percent across Linux, Windows and macOS.](/weekly-screenshots/2026.12.09/bonus-slides-11-claude-code-memory-cpu.jpg)
![Grok Bot in November: calls, gifts, team bots. Post listing new Grok Bot features from November, including phone calls, shopping deals, team bots and hidden-instruction warnings.](/weekly-screenshots/2026.12.09/bonus-slides-12-grok-bot-whats-new-nov.jpg)
![Grok Bot in December: triggers and Apple Health. Post listing new Grok Bot features from December, including event triggers, calls from your own number and Apple Health.](/weekly-screenshots/2026.12.09/bonus-slides-13-grok-bot-whats-new-dec.jpg)
![Perplexity: security agent use up 2.6x. Perplexity chart of cybersecurity agent turns growing from 73,600 in June to 193,900 in November.](/weekly-screenshots/2026.12.09/bonus-slides-14-perplexity-cybersecurity-turns.jpg)
![U.S. federal law, checked like code. Lexifina post saying it translated 302,443 sections of U.S. federal law into the Lean proof language and found 393 logic faults.](/weekly-screenshots/2026.12.09/bonus-slides-15-lexifina-federal-law-in-lean.jpg)
![A tax rule no year can meet. Timeline showing a tax rule whose dates cannot both be true, leaving no form named for years ending in 1982 and 1983.](/weekly-screenshots/2026.12.09/bonus-slides-16-lexifina-impossible-condition.jpg)
![A paragraph that applies only where it doesn't. A disability rule whose paragraph applies only to a child it does not apply to, shown as a switch in both positions.](/weekly-screenshots/2026.12.09/bonus-slides-17-lexifina-circular-paragraph.jpg)
![One Medicare period, two end dates. Medicare rule defining the same period twice, once ending in 2029 and once in 2027.](/weekly-screenshots/2026.12.09/bonus-slides-18-lexifina-conflicting-definition.jpg)
![One pig drug, two waiting times. Drug rule giving one product a five-day and a 24-hour wait before slaughter.](/weekly-screenshots/2026.12.09/bonus-slides-19-lexifina-pig-drug-contradiction.jpg)
![Over a third broke when later laws changed. Chart of errors by year, showing 5,934 of 16,577 traced errors broke when a later law removed what they cite.](/weekly-screenshots/2026.12.09/bonus-slides-20-lexifina-broken-later.jpg)
![Logic errors are the youngest. Chart of error families by year introduced, with logic errors the most recent at a median of 2012.](/weekly-screenshots/2026.12.09/bonus-slides-21-lexifina-logic-errors-youngest.jpg)
![Bigger laws leave more errors. Scatter chart of laws by sections changed and errors introduced, led by the 2017 tax act with 944.](/weekly-screenshots/2026.12.09/bonus-slides-22-lexifina-bigger-laws-more-errors.jpg)
![Most rule errors trace to the EPA and IRS. Bar chart of 33,839 errors traced to federal rules by agency, led by the EPA and the IRS.](/weekly-screenshots/2026.12.09/bonus-slides-23-lexifina-federal-rules-by-agency.jpg)
![Excited about AI: China 83%, U.S. 33%. Ipsos chart of the share of people in 32 countries excited by AI, from 83 percent in China to 26 percent in Canada.](/weekly-screenshots/2026.12.09/bonus-slides-24-ipsos-ai-sentiment.jpg)
![India is ChatGPT's biggest market. Chart of ChatGPT mobile users by country in April 2025, led by India at 13.5 percent.](/weekly-screenshots/2026.12.09/bonus-slides-25-india-chatgpt-top-country.jpg)
![Job openings: forward-deployed engineers 4.6x. Chart of change in engineering job openings over a year, with forward-deployed engineers up 361 percent and front-end down 51 percent.](/weekly-screenshots/2026.12.09/bonus-slides-26-engineering-roles-change.jpg)
![Who owns AI compute: projections to 2029. Chart of AI compute capacity by company projected to 2029, with a SpaceX line added by a social media user.](/weekly-screenshots/2026.12.09/bonus-slides-27-who-owns-ai-compute.jpg)
![Computing per dollar, 1939 to 2024. Chart of computations per second per constant dollar rising from 1939 to 2024 on a log scale.](/weekly-screenshots/2026.12.09/bonus-slides-28-price-performance-of-computation.jpg)
![When Cloudflare stumbles, the web notices. Social post with a Downdetector chart of Cloudflare problem reports spiking in the afternoon.](/weekly-screenshots/2026.12.09/bonus-slides-29-cloudflare-outage-reports.jpg)
![Teslas are becoming "sentient", says Musk. Elon Musk post saying people don't understand how sentient Teslas are becoming.](/weekly-screenshots/2026.12.09/bonus-slides-30-musk-sentient-teslas.jpg)
![Closing slide: see you December 23.](/weekly-screenshots/2026.12.09/bonus-slides-31-see-you-december-23.jpg)

_Next meetup: Wednesday, December 23, at noon._
