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

**In this edition:**

- **New this fortnight: the release board**: Amazon Ergo, OpenAI's dots, Gemini 4 Live, Ai2's Molmo 3, Qwen4-35B-A3B, Cursor's multiplayer agents, and Motional's robotaxi service
- **The week AI found cracks in cryptography**: what the labs and agencies said on November 30, December 1, December 2, December 3, and December 5
- **Labs say slow down**: Anthropic's delay and 14-day experiment, and OpenAI's essay on limits
- **Open weights: shipped and promised**: who actually released a model you can download, and a five-question checklist
- **Agents get a calendar and a team**: OpenAI's dots and Cursor's multiplayer agents
- **Robotaxis**: a new service in Las Vegas, and a freeway pause
- **Colorado watch**: the state AI law and a federal court order
- **One more thing**: Gemini 4 Live
- **Takeaways**

This edition covers **November 26–December 9, 2026** (America/Denver).

> **Evidence note:** Model launches, benchmark scores, and prices come from the companies that made them unless we name an independent source. When a company compares itself with a rival, the rival's numbers are the company's reading, not ours. Government and lab statements are what those institutions said; methods and exact timelines were withheld.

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

## Labs say slow down

![Branded slide: "Labs say slow down." Three cards: Anthropic's pretraining delay, Anthropic's 14-day wait, OpenAI's evolving limits. Illustrative framework, not a screenshot.](/weekly-screenshots/2026.12.09/slide-05-labs-slow-down.png)

Around November 30, two labs published essays, and both describe slowing down.

**Anthropic.** In "We Must Pace the Frontier, Part 2," dated only November 2026, Dario Amodei writes that Anthropic delayed pretraining its next model "by at least six weeks, from November to January," mainly to improve the security guarding the model's weights and the quality of its alignment. (Pretraining is the long, expensive first stage of building a model. Alignment is the work of making it behave as intended.) He says the delay "was not due to any safety or security incidents," that smaller-scale internal research has not paused, and that Anthropic will extend the delay if it is not satisfied by January. The essay separately says Anthropic recently paused the general release of new frontier models until its misuse classifiers improve, and delayed full internal use of one model. And it starts a small experiment: for the first 14 days after training a model that advances the frontier, Anthropic will not use it for research on improving future models. The essay also asks for laws, including risk assessments, testing and audits, and a waiting period of "perhaps 60 to 90 days initially" before a much more capable model can be used to build the next ([Amodei](https://darioamodei.com/post/we-must-pace-the-frontier-part-2)).

**OpenAI.** In "People must remain in control of the future" (November 30), Sam Altman and Greg Brockman propose two principles: evolving limits on how smart superintelligence becomes relative to people, and a requirement to show that safeguards are in place before passing each capability threshold. OpenAI says perplexity, a measure it calls its closest approximation of model IQ, used alongside other tests, is a promising basis for those thresholds, and that the first threshold should focus on monitorability, meaning whether people can still tell what a model is doing. It says that in September it paused training and evaluation of its most capable models for safety and security work, "at a real competitive cost" ([OpenAI](https://openai.com/index/people-must-remain-in-control-of-the-future/)).

**Why it matters.** Two competitors are saying, in writing, that the pace of the most capable models should be limited by something other than money. **Limits.** Both are the companies' own accounts. Nobody outside has verified the delays, and the legislation Anthropic describes is a proposal, not law.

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

## Agents get a calendar and a team

![Branded slide: "Agents get a calendar and a team." Left: OpenAI dots, a proactive assistant. Right: Cursor's @Build, a team agent with an identity. Illustrative framework, not a screenshot.](/weekly-screenshots/2026.12.09/slide-08-agents-calendar-team.png)

Last edition's thread was AI as a teammate. This fortnight, two products answered the next question: when an agent acts, who is it acting as?

**Dots.** On December 2, OpenAI brought dots to ChatGPT Plus worldwide and expanded availability to the European Economic Area, the UK, and Switzerland. Dots are available on Plus, Pro, Business Standard, and Business Premium, and are on by default for ChatGPT Enterprise. OpenAI describes them as proactive personal assistants that take on ongoing responsibilities and "find ways to help before you ask." Its examples include catching a bill increase, watching for a price drop, and tracking promises you made to prospects. In its refund example, the dot asks for approval before starting a request ([OpenAI](https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/)). The page also carries customer quotes; those are testimonials, not evidence.

**Cursor's multiplayer agents.** On December 7, Cursor's changelog says its cloud agents are now "built for multiplayer teamwork and steering by default." Mention `@Build` in a channel, thread, or pull request, and teammates can add context or steer the agent as it works. On shared surfaces like Slack, Microsoft Teams, Linear, GitHub, and Jira, agents run under a team-owned service account, and personal secrets, files, and skills are not loaded. Each steering teammate's auth, attribution, and billing is used for the work they steer. The changelog's own wording is "Working with Grok Build in Slack." Cursor's @Build is a separate product from xAI's Grok Bot, the Grok model, and Cursor Origin ([Cursor changelog](https://cursor.com/changelog)).

**Why it matters.** An assistant that acts without being asked needs clear rules about permission, and an agent that many people steer needs a clear account for who approved what. **Limits.** Both descriptions are the companies' own; we have not tested either product.

## Robotaxis: a new service in Las Vegas, and a freeway pause

![Branded slide: "A new robotaxi service, and a freeway pause." Left: Motional in Las Vegas. Right: Waymo's freeway pause. Illustrative framework, not a screenshot.](/weekly-screenshots/2026.12.09/slide-09-robotaxis.png)

**Motional, December 2.** Motional says its robotaxis are now fully driverless and commercial on Uber in Las Vegas, with all-electric IONIQ 5 vehicles and no extra cost when you are matched on UberX, Uber Electric, Uber Comfort, or Uber Comfort Electric in active service areas. Riders are notified and can switch to a non-driverless ride. Motional says it has driven more than a million autonomous miles in Las Vegas, which is its own figure, and ran a supervised pilot with Uber from 2022. The release gives no fleet size, hours, or full service map ([Motional](https://motional.com/news/motional-robotaxis-now-fully-driverless-uber-las-vegas)).

**Waymo's freeway pause.** California's Department of Motor Vehicles (DMV) restricted Waymo on freeways in mid-November, and the news broke on November 17, before this window; the order followed incidents including cars entering a construction zone and one trying to pass police conducting a traffic break ([LA Times](https://www.latimes.com/business/story/2026-11-17/california-dmv-bars-waymo-from-driving-on-freeways); [AP](https://apnews.com/article/waymo-driverless-vehicle-california-freeway-ban-37bcd5371a4699a1850b7666b271946b)). Waymo then paused freeway rides across its markets. In-window, a December 1 report says the pause continued, and that the DMV needs "sufficient evidence" that Waymo's cars can safely handle construction zones, emergency vehicles, and similar situations before it will review a return ([Annenberg Media](https://www.uscannenbergmedia.com/2026/12/01/waymo-suspends-its-vehicles-from-operating-on-us-freeways/)).

**Why it matters.** One company opened a new service, and another paused freeway rides after a regulator's action. **Limits.** Neither source offers safety statistics, so this is not a comparison of which service is safer.

## Colorado watch

This is a status box, not legal advice, and it relies on law-firm summaries because we have not checked the state's own filings. A Colorado law on automated decision tools, SB 26-189, takes effect January 1, 2027. As of Hoog Law's November 30 update, the Attorney General had adopted final rules on November 19 (before this window); they take effect 20 days after publication in the Colorado Register, which had not yet happened. Separately, a stipulated federal court order in the xAI lawsuit against the Attorney General bars the Attorney General from initiating enforcement "for conduct occurring on or before 14 days after the court rules on xAI’s motion for a preliminary injunction," which Hoog says is due within 28 days after the rules were adopted ([Hoog Law, updated November 30](https://hooglaw.com/ai-compliance/colorado-ai-law-enforcement-stay-final-rules.html)). That firm advises that the order limits when the state can act, not what the law requires, so businesses should still prepare. If you use AI to screen hires, loans, or similar decisions, ask a lawyer.

## One more thing: Gemini 4 Live

![Branded slide: "Gemini 4 Live: voice, faster." Four figures from Google: 0.39 seconds, 70+ languages, 2,000+ voices, and December 10 for eyewear. Vendor-reported.](/weekly-screenshots/2026.12.09/slide-10-gemini-live.png)

On December 2, Google released Gemini 4 Live and Live Translate, real-time voice models. Google says time to first audio is more than three times faster than Gemini 3.8 Live, 0.39 seconds versus over a second. Live Translate supports 70+ languages, and developers get more than 2,000 preset voices in AI Studio and the Gemini Live API. Live is already in the Gemini app, is in preview in Antigravity, and is rolling out in Search; Live Translate is rolling out in Google Translate and Google Meet. Google says both are coming soon to Gemini for business and to intelligent eyewear, which goes on shelves December 10, the day after the meetup. All the speed claims are Google's ([Google](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/)). This is a different thing from the Neon and Hydrogen models we covered last time.

## Takeaways

1. **Start your cryptography list now.** NSA and NIST both say to speed up the move to post-quantum cryptography. Know which vendors and devices hold your sensitive data, ask about their plans, and keep software updated.
2. **Ask the five open-weights questions before you build on a model.** "Open" can mean a free download under a permissive license, or a promise for later. Check which one you have.
3. **Decide who an agent acts as.** Before you let a proactive assistant or team agent act, set whose account it uses, what it must ask about first, and who reviews the result.

## The briefing in eleven slides

{{slideshow:slowing-down-shipping-on}}

_Next meetup: Wednesday, December 23, at noon._
