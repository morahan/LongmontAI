export interface SlideshowSlide {
    title: string;
    src: string;
}

export interface SlideshowEmbed {
    kind: 'pptx';
    src: string;
}

export interface SlideshowDeck {
    id: string;
    title: string;
    description: string;
    sourceUrl?: string;
    slides?: SlideshowSlide[];
    embed?: SlideshowEmbed;
}

function createSlides(basePath: string, titles: string[]): SlideshowSlide[] {
    return titles.map((title, index) => ({
        title,
        src: `${basePath}/slide-${String(index + 1).padStart(2, '0')}.png`,
    }));
}

export const slideshowDecks: Record<string, SlideshowDeck> = {
    "slowing-down-shipping-on": {
        "id": "slowing-down-shipping-on",
        "title": "Slowing down, shipping on",
        "description": "Eleven minimal slides for November 26–December 9, 2026, starting with a list of the eight topics: the week AI found cracks in cryptography and why post-quantum standards still hold, labs that chose to slow down, open weights shipped and promised, Amazon Ergo's ranks on its own page (second among the models Amazon shows on two agent tests, fourth of 11 on a third), agents with identities, a new robotaxi service and a freeway pause, and Gemini 4 Live. Vendor-reported figures are labeled on each slide and in the article.",
        "slides": [
            {
                "title": "Slowing down, shipping on",
                "src": "/weekly-screenshots/2026.12.09/slide-01-slowing-down-cover.png"
            },
            {
                "title": "In this edition",
                "src": "/slideshows/2026.12.09/slowing-down-shipping-on/slide-02-dec-09-in-this-edition.png"
            },
            {
                "title": "The week AI found cracks in cryptography",
                "src": "/weekly-screenshots/2026.12.09/slide-03-crypto-cracks.png"
            },
            {
                "title": "Today's post-quantum standards still hold",
                "src": "/weekly-screenshots/2026.12.09/slide-04-pqc-still-holds.png"
            },
            {
                "title": "Labs say slow down",
                "src": "/weekly-screenshots/2026.12.09/slide-05-labs-slow-down.png"
            },
            {
                "title": "Open weights: shipped and promised",
                "src": "/weekly-screenshots/2026.12.09/slide-06-open-weights.png"
            },
            {
                "title": "Amazon's open model: second on two agent tests, fourth on a third",
                "src": "/weekly-screenshots/2026.12.09/slide-07-amazon-ergo.png"
            },
            {
                "title": "Agents get a calendar and a team",
                "src": "/weekly-screenshots/2026.12.09/slide-08-agents-calendar-team.png"
            },
            {
                "title": "A new robotaxi service, and a freeway pause",
                "src": "/weekly-screenshots/2026.12.09/slide-09-robotaxis.png"
            },
            {
                "title": "Gemini 4 Live: voice, faster",
                "src": "/weekly-screenshots/2026.12.09/slide-10-gemini-live.png"
            },
            {
                "title": "Thank you",
                "src": "/slideshows/2026.12.09/slowing-down-shipping-on/slide-11-close.png"
            }
        ]
    },
    "chatbot-to-teammate": {
        "id": "chatbot-to-teammate",
        "title": "From chatbot to teammate",
        "description": "Ten minimal slides for November 11–25, 2026: AI moving from chatbots to teammates, Gemini 4 Neon's scores, OpenAI's MedChemBench, why Xhigh effort beat max effort, August's spike in exploited zero-days, Gallup's AI optimism survey, Starship's first upper-stage catch, launch costs drawn to scale, and where the \"$2/kg\" figure comes from, and a chart on billionaires and poverty. Vendor-reported figures are labeled on each slide and in the article.",
        "slides": [
            {
                "title": "From chatbot to teammate",
                "src": "/weekly-screenshots/2026.11.25/slide-01-teammate-cover.png"
            },
            {
                "title": "AI is moving from answers to ownership",
                "src": "/weekly-screenshots/2026.11.25/slide-02-chatbot-to-teammate.png"
            },
            {
                "title": "Google's middle model scores near the top: Gemini 4 Neon",
                "src": "/weekly-screenshots/2026.11.25/slide-03-gemini-neon.png"
            },
            {
                "title": "Models are learning to read molecules: MedChemBench",
                "src": "/weekly-screenshots/2026.11.25/slide-04-medchembench.png"
            },
            {
                "title": "Xhigh effort beat max effort",
                "src": "/weekly-screenshots/2026.11.25/slide-05-max-effort.png"
            },
            {
                "title": "Zero-day exploits spiked in August",
                "src": "/weekly-screenshots/2026.11.25/slide-06-zero-days.png"
            },
            {
                "title": "Americans are among the least hopeful about AI",
                "src": "/weekly-screenshots/2026.11.25/slide-07-optimism.png"
            },
            {
                "title": "Starship came home",
                "src": "/weekly-screenshots/2026.11.25/slide-08-starship-catch.png"
            },
            {
                "title": "More billionaires, less poverty?",
                "src": "/weekly-screenshots/2026.11.25/slide-09-billionaires-poverty.png"
            },
            {
                "title": "Thank you",
                "src": "/slideshows/2026.11.25/chatbot-to-teammate/slide-10-close.png"
            }
        ]
    },
    "promised-weights-gated-agents": {
        "id": "promised-weights-gated-agents",
        "title": "Promised weights, gated agents",
        "description": "Ten educational slides for October 29–November 11, 2026: the new-model release board (Claude Fable 5.2, Gemini 4 Carbon, Muse Ember, Mistral Large 4 open weights), promised versus shipped open weights, the cost of a token versus the cost of a task, agent checkpoints, agent memory and dreaming, robotaxi expansion and sealed paperwork, humanoid orders and a 24-hour store trial, Colorado's pending AI rules, and three things to try this week. Vendor-reported and company-published figures are labeled in the article.",
        "slides": [
            {
                "title": "Promised weights, gated agents",
                "src": "/weekly-screenshots/2026.11.11/slide-01-cover.png"
            },
            {
                "title": "New this fortnight: Fable 5.2, Gemini 4 Carbon, Muse Ember, Mistral Large 4 weights",
                "src": "/weekly-screenshots/2026.11.11/slide-02-release-board.png"
            },
            {
                "title": "Promised vs. shipped: Kimi weights out, Hy4 and Inkling 2 Small pending",
                "src": "/weekly-screenshots/2026.11.11/slide-03-promised-vs-shipped.png"
            },
            {
                "title": "The cost of a token vs. the cost of a task",
                "src": "/weekly-screenshots/2026.11.11/slide-04-token-vs-task.png"
            },
            {
                "title": "Agents get checkpoints: hooks, isolated desktops, and a scope test",
                "src": "/weekly-screenshots/2026.11.11/slide-05-agents-get-checkpoints.png"
            },
            {
                "title": "Agents that remember: notes, dreaming, and a Claude Duet expectation",
                "src": "/weekly-screenshots/2026.11.11/slide-06-agent-memory.png"
            },
            {
                "title": "More cities, still-sealed paperwork",
                "src": "/weekly-screenshots/2026.11.11/slide-07-cities-and-sealed-paper.png"
            },
            {
                "title": "Orders, listings, and a 24-hour store shift",
                "src": "/weekly-screenshots/2026.11.11/slide-08-orders-listings-store-shift.png"
            },
            {
                "title": "Colorado: rules pending, permits and data-center limits moving",
                "src": "/weekly-screenshots/2026.11.11/slide-09-colorado-pending.png"
            },
            {
                "title": "Close and ask: three things to try this week",
                "src": "/weekly-screenshots/2026.11.11/slide-10-close-ask.png"
            }
        ]
    },
    "opening-the-books": {
        "id": "opening-the-books",
        "title": "Opening the Books",
        "description": "Eight slides on October 14–27, 2026: Anthropic's S-1 revenue, compute costs and customers, GPT-6.1 Terra, Genie 4, Apple's AI hardware, and what Nvidia and SpaceX earn from AI compute.",
        "slides": [
            {
                "title": "Opening the Books: fourteen days of AI, October 14–27, 2026",
                "src": "/slideshows/2026.10.28/opening-the-books/slide-01.png"
            },
            {
                "title": "Anthropic's quarterly revenue grew from $376M to $11.6B in five quarters",
                "src": "/slideshows/2026.10.28/opening-the-books/slide-02.png"
            },
            {
                "title": "Anthropic's compute cost fell from 251% to 48% of revenue; first operating profit of $974M",
                "src": "/slideshows/2026.10.28/opening-the-books/slide-03.png"
            },
            {
                "title": "Anthropic customers: 11,900+ spending $100K, about 900% net revenue retention, $6.6M revenue per employee",
                "src": "/slideshows/2026.10.28/opening-the-books/slide-04.png"
            },
            {
                "title": "GPT-6.1 Terra: $1 / $5 per million tokens, 50.3% on Terminal-Bench 4.0, over 3x faster than Sol",
                "src": "/slideshows/2026.10.28/opening-the-books/slide-05.png"
            },
            {
                "title": "Genie 4 adds sound and live text steering to real-time simulated worlds",
                "src": "/slideshows/2026.10.28/opening-the-books/slide-06.png"
            },
            {
                "title": "Apple: iMac M6 up to 5x faster on-device AI vs the M4 iMac; iPad mini 4.5x AI vs the previous iPad mini; Apple TV 4K 2x GPU vs the previous model",
                "src": "/slideshows/2026.10.28/opening-the-books/slide-07.png"
            },
            {
                "title": "Nvidia earns about $40B per gigawatt with Rubin; SpaceX's AI segment grew 830%",
                "src": "/slideshows/2026.10.28/opening-the-books/slide-08.png"
            }
        ]
    },
    "agent-factory": {
        "id": "agent-factory",
        "title": "From doing the task to running the factory",
        "description": "Six hand-drawn sketches on how AI agents change knowledge work: from waiting on one person to running a line of agents, what starts an agent, the agent loop, prompts and skills, and the software factory.",
        "slides": [
            {
                "title": "Today: a line of agents waits on one person",
                "src": "/slideshows/2026.10.14/agent-factory/agent-factory-01-today-agents-wait-on-you.jpg"
            },
            {
                "title": "The future: agents run the line while you design it",
                "src": "/slideshows/2026.10.14/agent-factory/agent-factory-02-future-agents-run-the-line.jpg"
            },
            {
                "title": "What starts an agent: a schedule, a webhook, an incident, feedback, a bug hunt, or another agent",
                "src": "/slideshows/2026.10.14/agent-factory/agent-factory-03-what-starts-an-agent.jpg"
            },
            {
                "title": "The agent loop: trigger, agent works, check, repeat",
                "src": "/slideshows/2026.10.14/agent-factory/agent-factory-04-trigger-work-check-repeat.jpg"
            },
            {
                "title": "Prompts and skills: turn a repeated task into a reusable skill",
                "src": "/slideshows/2026.10.14/agent-factory/agent-factory-05-prompts-and-skills.jpg"
            },
            {
                "title": "From agentic loop to software factory: many loops chained together",
                "src": "/slideshows/2026.10.14/agent-factory/agent-factory-06-agentic-loop-to-software-factory.jpg"
            }
        ]
    },
    'host-then-cheap-stack': {
    "id": "host-then-cheap-stack",
    "title": "The teammate, then the Flash",
    "description": "Six educational slides: Grok Bot as the teammate, then GLM-5.3-Flash with a date on the price.",
    "slides": [
        {
            "title": "The teammate, then the Flash",
            "src": "/slideshows/2026.09.02/host-then-cheap-stack/slide-01.png"
        },
        {
            "title": "Grok Bot is the teammate",
            "src": "/slideshows/2026.09.02/host-then-cheap-stack/slide-02.png"
        },
        {
            "title": "Keep the names straight",
            "src": "/slideshows/2026.09.02/host-then-cheap-stack/slide-03.png"
        },
        {
            "title": "GLM-5.3-Flash has a date on the price",
            "src": "/slideshows/2026.09.02/host-then-cheap-stack/slide-04.png"
        },
        {
            "title": "The rest of the board",
            "src": "/slideshows/2026.09.02/host-then-cheap-stack/slide-05.png"
        },
        {
            "title": "One teammate. One dated promo.",
            "src": "/slideshows/2026.09.02/host-then-cheap-stack/slide-06.png"
        }
    ]
},
    'astra-then-projects': {
        id: 'astra-then-projects',
        title: 'Astra, then Projects',
        description: 'Seven source-briefing slides on Astra budgets, Cursor Projects, and bounded experiments. Read the article for source qualifications and supporting claims.',
        sourceUrl: '/documents/2026.09.16/astra-then-projects-briefing.pdf',
        slides: createSlides('/slideshows/2026.09.16/astra-then-projects', [
            'Astra, then Projects',
            'Price the hard job first: Astra standard input $10, output $50 per million; 1.05M context',
            'Above 272K input tokens, Astra charges 2× input and cache, 1.5× output for the full request',
            'Cursor Projects: coordinator, cloud and local agents, shared context, and subscriptions',
            'Test one bounded Project with a review at each merge; vendor PR claims are not independent measurements',
            'Supporting price and release board remains provisional: check effective dates, usage rates, and evidence type',
            'One hard job, one bounded Project: bring back cost, result, and the approval you kept',
        ]),
    },
    'work-keeps-running': {
        id: 'work-keeps-running',
        title: 'The work keeps running',
        description: 'Nine visual moves from persistent agents through physical AI and the hardware floor.',
        slides: createSlides('/slideshows/2026.08.19/work-keeps-running', [
            'The work keeps running',
            'Five moves',
            'Grok Bot is a computer',
            'Local agents get serious',
            'Route for cost. Then speed.',
            'A bound moved. The hypothesis did not.',
            'One more day',
            'Hardware sets the floor',
            'Hand it off. Verify it.',
        ]),
    },
    'signal-routing': {
        id: 'signal-routing',
        title: 'Signal Routing',
        description: 'A visual briefing on model selection, evidence, embodied AI, open weights, and verification.',
        slides: createSlides('/slideshows/2026.08.05/signal-routing', [
            'Signal Routing',
            'The release board',
            'Evidence before deployment',
            'The physical stack',
            'Open weights and on-device models',
            'Market incentives',
            'Governance and verification',
            'Route the work, measure the claim',
        ]),
    },
    'efficiency-frontier': {
        id: 'efficiency-frontier',
        title: 'The Efficiency Frontier',
        description: 'A July 22 visual briefing on capability, cost, model routing, and the memory constraints reshaping the AI supply chain.',
        sourceUrl: '/slideshows/2026.07.22/efficiency-frontier/efficiency-frontier-briefing.pptx',
        slides: createSlides('/slideshows/2026.07.22/efficiency-frontier', [
            'The Efficiency Frontier',
            'A leaderboard is a signal, not a selection',
            'The same benchmark, stripped of the glow',
            'Output tokens make the price ladder concrete',
            'The frontier is moving beyond code',
            'Long runs turn model choice into an operating decision',
            'Smaller can mean dramatically cheaper without being less useful',
            'The workflow can dominate the model bill',
            'A working demo is not the same thing as a working system',
            'The rate card changes the routing conversation',
            'Reasoning level changes the complete cost matrix',
            'The baseline tiers are a usable routing menu',
            'A simple multiplier makes tradeoffs memorable',
            'AI demand is showing up in the physical economy',
            'Higher component costs can reach the price tag',
            'Micron mobile and client margins have surged',
            'The revenue flow shows where the upside lands',
            'Memory revenue is climbing at a new scale',
            'Each generation asks for more memory',
            'Measure the whole system. Then route the work.',
        ]),
    },
    'agent-economy': {
        id: 'agent-economy',
        title: 'The Agent Economy Gets Real',
        description: 'A May 27 briefing on agent marketplaces, token economics, model routing, spec-driven workflows, AI science, safety, and compute infrastructure.',
        sourceUrl: '/slideshows/2026.05.27/agent-economy/the-agent-economy-gets-real.pptx',
        slides: createSlides('/slideshows/2026.05.27/agent-economy', [
            'The Agent Economy Gets Real',
            'Frontier models are now a routing problem',
            'Token demand is becoming industrial-scale throughput',
            'Agents are turning into a labor market',
            'Coding agents are becoming an operating stack',
            'Specs are the new product surface',
            'AI science crosses from headline to verification',
            'Alignment progress is becoming measurable product work',
            'Compute is the board the whole game is played on',
            'Data centers are moving into the space race',
            'Frontier labs are now macroeconomic actors',
            'Price-performance becomes a strategy, not a footnote',
            'The human job moves upstream',
            'Build with agents. Price the loop. Verify the output.',
        ]),
    },
    'custom-apps': {
        id: 'custom-apps',
        title: 'The Best 25 Minute Lesson for Making Custom Apps Using AI',
        description: 'A hands-on primer covering the 3 levels of AI productivity, chatboxes vs. project folders, APIs explained via analogy, and a live business review puller built with Google Antigravity.',
        sourceUrl: '/slideshows/2026.05.27/custom-apps/finalized-presentation.pdf',
        slides: createSlides('/slideshows/2026.05.27/custom-apps', [
            'The Best 25 Minute Lesson for Making Custom Apps Using AI',
            "Today's Agenda",
            'What Are the 3 Levels of AI Productivity?',
            'What Is an AI Chatbox?',
            'What Is a Project Folder?',
            'The Production System',
            'What Is an API? The Cook\'s Ticket Analogy',
            'The Project: Live Build — Business Review Puller',
            'Scaling Your Success',
            'Ask, Lecture, or Hire',
        ]),
    },
    'ai-avalanche': {
        id: 'ai-avalanche',
        title: 'The 2026 AI Avalanche',
        description: 'A frontier-model briefing on routing, orchestration, agent safety, infrastructure, IP pressure, and national AI policy.',
        sourceUrl: '/slideshows/2026.04.15/ai-avalanche/the-2026-ai-avalanche.pptx',
        slides: createSlides('/slideshows/2026.04.15/ai-avalanche', [
            'Benchmark Comparison: Minimax, Claude, Codex, GLM, Kimi',
            'The Frontier Tier Matrix',
            'The Efficiency Routing Tier',
            'The Specialist Override',
            'The Paradigm Shift: From Models to Orchestration',
            'The Blueprint for Autonomous Production',
            'The Agentic Immune System',
            'The Horizon: World Modeling',
            'The Physical Reality of Reasoning',
            'The AI Factory Upgraded',
            'Collision with the Real World: IP Realities',
            'The Regulatory Shield: National AI Policy',
            'The 2026 Strategic Playbook',
        ]),
    },
    'scaling-ai': {
        id: 'scaling-ai',
        title: 'The Physical Reality of AI: 2026 State of the Union',
        description: 'A research synthesis on software adoption, synthetic data, compute supply chains, data-center limits, hardware efficiency, talent flows, and strategic scaling constraints.',
        sourceUrl: '/slideshows/2026.04.29/scaling-ai/scaling-ai-into-reality.pptx',
        slides: createSlides('/slideshows/2026.04.29/scaling-ai', [
            'The Physical Reality of AI: 2026 State of the Union',
            'Software scaling has achieved historic velocity and reach',
            'Capabilities exhibit a jagged frontier between digital reasoning and physical grounding',
            'Scientific and clinical applications shift toward full workflow replacement',
            'The era of brute-force data scraping is approaching a terminal wall',
            'Synthetic data is highly effective for refinement, but fails as a primary foundation',
            'Global AI compute capacity is compounding at 3.3x annually',
            'The expanding compute footprint relies on a singular supply chain vulnerability',
            'Data center infrastructure is hitting the absolute limits of the power grid',
            'The emulation bottleneck: optimizing AI power draw is currently too slow to be practical',
            'MIT EnergAIzer maps software patterns directly to power draw',
            'Achieving 8% error rates through dynamic hardware correction',
            'The U.S. leads in deployment and capital, but the performance gap has closed',
            'U.S. talent acquisition faces an 89% migration cliff',
            'A 50-point expectation gap divides the builders from the public',
            'The trilemma of scaling: the era of brute-force AI is ending',
            'Strategic imperatives for the physical reality of AI',
        ]),
    },
    'ai-landscape-june-2026': {
        id: 'ai-landscape-june-2026',
        title: 'The AI Landscape — June 2026',
        description: 'A one-page state-of-play for the June 10 meetup: frontier models, coding harnesses, agent frameworks, and the open-weights frontier — captured one day after Claude Fable 5 landed.',
        sourceUrl: '/slideshows/2026.06.10/ai-landscape/ai-landscape-june-2026.pptx',
        embed: {
            kind: 'pptx',
            src: '/slideshows/2026.06.10/ai-landscape/ai-landscape-june-2026.pptx',
        },
    },
    'minimax-m3-frontier': {
        id: 'minimax-m3-frontier',
        title: 'MiniMax M3: At the Frontier',
        description: 'A deep dive on MiniMax M3 — the top-tier agentic coding entrant that dropped just before the June 10 meetup.',
        sourceUrl: '/slideshows/2026.06.10/minimax-m3/minimax-m3-frontier.pptx',
        embed: {
            kind: 'pptx',
            src: '/slideshows/2026.06.10/minimax-m3/minimax-m3-frontier.pptx',
        },
    },
    'fable-fallout': {
        id: 'fable-fallout',
        title: 'Routing, Budgets, and Verification',
        description: 'A June 24 visual briefing on Fable access risk, token maxxing, Claude Code workflow harnesses, GLM routing, and verification discipline.',
        sourceUrl: '/slideshows/2026.06.24/fable-fallout/fable-fallout-briefing.pptx',
        slides: createSlides('/slideshows/2026.06.24/fable-fallout', [
            'Routing the Fallout',
            'Inference got cheaper',
            'Work got hungrier',
            'A top model can become a fragile dependency',
            'The workflow is the product surface',
            'Verification becomes a workflow',
            'Route the model, not the belief',
            'Proof before publish',
            'Coding tools are becoming infrastructure bets',
        ]),
    },
    'models-as-munitions': {
        id: 'models-as-munitions',
        title: 'Models as Munitions',
        description: 'A curated July 8 briefing on autonomous ransomware, frontier-model release gates, and the orchestration evidence that matters to local builders.',
        sourceUrl: '/slideshows/2026.07.08/models-as-munitions/models-as-munitions-briefing.pptx',
        slides: [
            {
                title: 'Models as Munitions',
                src: '/slideshows/2026.07.08/models-as-munitions/slide-01.png',
            },
            {
                title: 'JADEPUFFER made autonomous ransomware real',
                src: '/slideshows/2026.07.08/models-as-munitions/assets/jadepuffer-agentic-ransomware.png',
            },
            {
                title: 'Safety margins now shape frontier-model release gates',
                src: '/slideshows/2026.07.08/models-as-munitions/assets/gpt-5.6-safety-margins.png',
            },
            {
                title: 'Zenith: 2.06 average rank and 92% dominance',
                src: '/slideshows/2026.07.08/models-as-munitions/assets/zenith-frontier-swe.png',
            },
            {
                title: 'Fugu Ultra: 86.6 on CharXiv and 73.7 on SWE-Bench Pro',
                src: '/slideshows/2026.07.08/models-as-munitions/assets/fugu-key-benchmarks.png',
            },
            {
                title: 'Route the model. Patch the doors. Keep a local copy.',
                src: '/slideshows/2026.07.08/models-as-munitions/slide-12.png',
            },
        ],
    },
};
