import {
  chineseModelReleases,
  type ChineseModelProvider,
  type ChineseModelRelease,
} from '../articles/chinese-model-releases';
import { modelCatalog } from './modelCatalog.generated';
import { modelWatchArchive } from './modelWatch';

export const timelineCategories = [
  'Research breakthrough',
  'Paper',
  'Model release',
  'Agents and tools',
  'Open weight',
  'Compute',
  'Scientific insight',
  'Forecast',
] as const;

export type TimelineCategory = (typeof timelineCategories)[number];

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  organization: string;
  category: TimelineCategory;
  summary: string;
  source: string;
  sourceUrl: string;
  openWeight?: boolean;
  notable?: boolean;
}

const historicTimelineEvents: TimelineEvent[] = [
  {
    id: 'turing-computing-machinery', date: '1950-10-01', title: 'Computing Machinery and Intelligence', organization: 'Alan Turing', category: 'Paper',
    summary: 'Turing reframed the question of machine intelligence around an operational imitation game, now commonly called the Turing test.',
    source: 'Mind, 1950', sourceUrl: 'https://academic.oup.com/mind/article/LIX/236/433/986238', notable: true,
  },
  {
    id: 'dartmouth-workshop', date: '1956-06-18', title: 'Dartmouth Summer Research Project', organization: 'John McCarthy, Marvin Minsky, Claude Shannon and Nathaniel Rochester', category: 'Research breakthrough',
    summary: 'The proposal gave artificial intelligence its durable name and set out a research program for learning, language, abstraction and creativity.',
    source: 'Dartmouth proposal archive', sourceUrl: 'http://jmc.stanford.edu/articles/dartmouth/dartmouth.pdf', notable: true,
  },
  {
    id: 'perceptron', date: '1958-07-01', title: 'The Perceptron', organization: 'Frank Rosenblatt', category: 'Research breakthrough',
    summary: 'Rosenblatt described a trainable pattern-recognition system, an early landmark in neural-network learning.',
    source: 'Psychological Review, 1958', sourceUrl: 'https://psycnet.apa.org/record/1959-09865-001', notable: true,
  },
  {
    id: 'backpropagation', date: '1986-10-09', title: 'Back-propagating errors', organization: 'Rumelhart, Hinton and Williams', category: 'Paper',
    summary: 'The paper popularized gradient-based training for multi-layer neural networks and helped make modern deep learning practical.',
    source: 'Nature, 1986', sourceUrl: 'https://www.nature.com/articles/323533a0', notable: true,
  },
  {
    id: 'deep-blue', date: '1997-05-11', title: 'Deep Blue defeats Garry Kasparov', organization: 'IBM', category: 'Research breakthrough',
    summary: 'IBM\'s chess system won a six-game match against the reigning world champion, an early public benchmark for machine performance.',
    source: 'IBM archive', sourceUrl: 'https://www.ibm.com/history/deep-blue', notable: true,
  },
  {
    id: 'kurzweil-age-spiritual-machines', date: '1999-01-01', title: 'The Age of Spiritual Machines', organization: 'Ray Kurzweil', category: 'Forecast',
    summary: 'Kurzweil published a long-range forecast that computers would reach human-level intelligence around 2029. It is a forecast, not a scientific result.',
    source: 'The Age of Spiritual Machines, 1999', sourceUrl: 'https://www.kurzweilai.net/the-age-of-spiritual-machines', notable: true,
  },
  {
    id: 'deep-belief-nets', date: '2006-07-01', title: 'Deep belief nets', organization: 'Geoffrey Hinton, Simon Osindero and Yee-Whye Teh', category: 'Paper',
    summary: 'Layer-wise training renewed practical interest in deep neural networks during a period when the field was often described simply as machine learning.',
    source: 'Neural Computation, 2006', sourceUrl: 'https://www.cs.toronto.edu/~hinton/absps/fastnc.pdf', notable: true,
  },
  {
    id: 'imagenet', date: '2009-06-20', title: 'ImageNet dataset and challenge', organization: 'Fei-Fei Li and collaborators', category: 'Research breakthrough',
    summary: 'A large labeled visual dataset and competition created a common proving ground for image recognition systems.',
    source: 'ImageNet', sourceUrl: 'https://www.image-net.org/', notable: true,
  },
  {
    id: 'alexnet', date: '2012-09-30', title: 'AlexNet wins ImageNet', organization: 'Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton', category: 'Research breakthrough',
    summary: 'A deep convolutional network dramatically improved ImageNet classification, helping trigger the modern deep-learning wave in computer vision.',
    source: 'ImageNet Classification with Deep Convolutional Neural Networks', sourceUrl: 'https://web.stanford.edu/class/cs231m/references/alexnet.pdf', notable: true,
  },
  {
    id: 'gan', date: '2014-06-10', title: 'Generative Adversarial Nets', organization: 'Ian Goodfellow and collaborators', category: 'Paper',
    summary: 'GANs proposed adversarial training between generator and discriminator networks, opening a major line of image generation research.',
    source: 'NeurIPS 2014', sourceUrl: 'https://arxiv.org/abs/1406.2661', notable: true,
  },
  {
    id: 'resnet', date: '2015-12-10', title: 'Deep Residual Learning for Image Recognition', organization: 'Kaiming He and collaborators', category: 'Paper',
    summary: 'Residual connections made much deeper vision networks trainable and became a standard architectural ingredient across machine learning.',
    source: 'CVPR 2016', sourceUrl: 'https://arxiv.org/abs/1512.03385', notable: true,
  },
  {
    id: 'alphago', date: '2016-03-15', title: 'AlphaGo defeats Lee Sedol', organization: 'Google DeepMind', category: 'Research breakthrough',
    summary: 'The 4-1 match win joined deep learning, reinforcement learning and search in a highly visible demonstration of machine game play.',
    source: 'Google DeepMind', sourceUrl: 'https://deepmind.google/research/alphago/', notable: true,
  },
  {
    id: 'attention-is-all-you-need', date: '2017-06-12', title: 'Attention Is All You Need', organization: 'Google Brain and Google Research', category: 'Paper',
    summary: 'The Transformer replaced recurrence with attention, allowing highly parallel sequence modeling and becoming the core architecture behind most modern language models.',
    source: 'NeurIPS 2017', sourceUrl: 'https://research.google/pubs/attention-is-all-you-need/', notable: true,
  },
  {
    id: 'bert', date: '2018-10-11', title: 'BERT released', organization: 'Google', category: 'Open weight',
    summary: 'Bidirectional Transformer models and pretrained weights were released for broad reuse, rapidly reshaping language-understanding practice.',
    source: 'Google AI Blog', sourceUrl: 'https://research.google/blog/open-sourcing-bert-state-of-the-art-pre-training-for-natural-language-processing/', openWeight: true, notable: true,
  },
  {
    id: 'gpt-2', date: '2019-11-05', title: 'GPT-2 full model released', organization: 'OpenAI', category: 'Open weight',
    summary: 'OpenAI released the full GPT-2 model and source after a staged rollout, making a large generative language model broadly downloadable.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/gpt-2-1-5b-release/', openWeight: true, notable: true,
  },
  {
    id: 'gpt-3', date: '2020-06-11', title: 'GPT-3 API announced', organization: 'OpenAI', category: 'Model release',
    summary: 'A large autoregressive language model became available through an API, helping establish the modern platform model for hosted foundation models.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/openai-api/', notable: true,
  },
  {
    id: 'alphafold-2', date: '2020-11-30', title: 'AlphaFold 2 at CASP14', organization: 'Google DeepMind', category: 'Scientific insight',
    summary: 'AlphaFold demonstrated a major leap in protein-structure prediction, a signal that learned systems could produce useful scientific infrastructure.',
    source: 'Google DeepMind', sourceUrl: 'https://deepmind.google/blog/alphafold-a-solution-to-a-50-year-old-grand-challenge-in-biology/', notable: true,
  },
  {
    id: 'stable-diffusion', date: '2022-08-22', title: 'Stable Diffusion public release', organization: 'Stability AI, CompVis and LAION', category: 'Open weight',
    summary: 'Text-to-image weights enabled local and community deployment at a scale that helped define the open generative-image ecosystem.',
    source: 'Stability AI', sourceUrl: 'https://stability.ai/news/stable-diffusion-public-release', openWeight: true, notable: true,
  },
  {
    id: 'chatgpt', date: '2022-11-30', title: 'ChatGPT research preview', organization: 'OpenAI', category: 'Model release',
    summary: 'A conversational interface put instruction-following language models directly in front of a mass audience.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/chatgpt/', notable: true,
  },
  {
    id: 'gpt-4', date: '2023-03-14', title: 'GPT-4 released', organization: 'OpenAI', category: 'Model release',
    summary: 'OpenAI introduced a large-scale multimodal model with stronger reasoning and instruction-following capabilities.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/gpt-4-research/', notable: true,
  },
  {
    id: 'llama', date: '2023-02-24', title: 'LLaMA research model', organization: 'Meta AI', category: 'Open weight',
    summary: 'Meta released foundation-model research weights to qualified researchers, catalyzing a new generation of openly available language-model work.',
    source: 'Meta AI', sourceUrl: 'https://ai.meta.com/blog/large-language-model-llama-meta-ai/', openWeight: true, notable: true,
  },
  {
    id: 'h100', date: '2022-03-22', title: 'NVIDIA H100 Hopper announced', organization: 'NVIDIA', category: 'Compute',
    summary: 'Hopper introduced the H100 and a Transformer Engine, creating a new compute platform for large-scale model training and inference.',
    source: 'NVIDIA', sourceUrl: 'https://blogs.nvidia.com/blog/ai-factories-hopper-h100-nvidia-ceo-jensen-huang/', notable: true,
  },
  {
    id: 'gemini-1', date: '2023-12-06', title: 'Gemini 1.0 introduced', organization: 'Google', category: 'Model release',
    summary: 'Google introduced a multimodal model family spanning Ultra, Pro and Nano, with product and developer availability rolling out afterward.',
    source: 'Google', sourceUrl: 'https://blog.google/technology/ai/google-gemini-ai/', notable: true,
  },
  {
    id: 'mistral-7b', date: '2023-09-27', title: 'Mistral 7B released', organization: 'Mistral AI', category: 'Open weight',
    summary: 'A permissively licensed 7B model from a new European lab became a widely used compact open-weight baseline.',
    source: 'Mistral AI', sourceUrl: 'https://mistral.ai/news/announcing-mistral-7b/', openWeight: true, notable: true,
  },
  {
    id: 'alphageometry', date: '2024-01-17', title: 'AlphaGeometry announced', organization: 'Google DeepMind', category: 'Scientific insight',
    summary: 'A neuro-symbolic system combined language-model pattern proposals with a symbolic engine to solve Olympiad-level geometry problems.',
    source: 'Google DeepMind', sourceUrl: 'https://deepmind.google/blog/alphageometry-an-olympiad-level-ai-system-for-geometry/', notable: true,
  },
  {
    id: 'claude-3', date: '2024-03-04', title: 'Claude 3 model family', organization: 'Anthropic', category: 'Model release',
    summary: 'Anthropic released Opus, Sonnet and Haiku, a multi-tier frontier model family with vision capability.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/news/claude-3-family', notable: true,
  },
  {
    id: 'blackwell', date: '2024-03-18', title: 'NVIDIA Blackwell platform', organization: 'NVIDIA', category: 'Compute',
    summary: 'NVIDIA announced the Blackwell architecture and GB200 systems to increase training and inference scale for trillion-parameter-era workloads.',
    source: 'NVIDIA', sourceUrl: 'https://www.nvidia.com/en-us/data-center/blackwell-platform/', notable: true,
  },
  {
    id: 'llama-3', date: '2024-04-18', title: 'Llama 3 released', organization: 'Meta AI', category: 'Open weight',
    summary: 'Meta published 8B and 70B model weights under its community license, expanding the practical capability of openly distributed language models.',
    source: 'Meta AI', sourceUrl: 'https://ai.meta.com/blog/meta-llama-3/', openWeight: true, notable: true,
  },
  {
    id: 'alphafold-3', date: '2024-05-08', title: 'AlphaFold 3 announced', organization: 'Google DeepMind and Isomorphic Labs', category: 'Scientific insight',
    summary: 'AlphaFold 3 extended molecular-structure prediction to interactions involving proteins, DNA, RNA and small molecules.',
    source: 'Google DeepMind', sourceUrl: 'https://deepmind.google/discover/blog/alphafold-3-predicting-the-structure-and-interactions-of-all-lifes-molecules/', notable: true,
  },
  {
    id: 'gpt-4o', date: '2024-05-13', title: 'GPT-4o introduced', organization: 'OpenAI', category: 'Model release',
    summary: 'OpenAI introduced a natively multimodal flagship model designed for text, vision and audio interaction.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/hello-gpt-4o/', notable: true,
  },
  {
    id: 'gemini-1-5', date: '2024-02-15', title: 'Gemini 1.5 and one-million-token context', organization: 'Google', category: 'Model release',
    summary: 'Google previewed Gemini 1.5 Pro with a mixture-of-experts architecture and long-context capability.',
    source: 'Google', sourceUrl: 'https://blog.google/technology/ai/google-gemini-next-generation-model-february-2024/', notable: true,
  },
  {
    id: 'deepseek-r1', date: '2025-01-20', title: 'DeepSeek-R1 released', organization: 'DeepSeek', category: 'Open weight',
    summary: 'DeepSeek released reasoning-model weights and technical details, intensifying attention on reinforcement learning, inference-time reasoning and Chinese open-weight labs.',
    source: 'DeepSeek', sourceUrl: 'https://github.com/deepseek-ai/DeepSeek-R1', openWeight: true, notable: true,
  },
  {
    id: 'grok-3', date: '2025-02-17', title: 'Grok 3 introduced', organization: 'xAI', category: 'Model release',
    summary: 'xAI introduced its Grok 3 model family and reasoning-oriented variants for its product and API ecosystem.',
    source: 'xAI', sourceUrl: 'https://x.ai/news/grok-3', notable: true,
  },
  {
    id: 'claude-3-7', date: '2025-02-24', title: 'Claude 3.7 Sonnet', organization: 'Anthropic', category: 'Model release',
    summary: 'Anthropic released a hybrid-reasoning model that let users choose between a faster response and extended thinking.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/news/claude-3-7-sonnet', notable: true,
  },
  {
    id: 'gemini-2-5', date: '2025-03-25', title: 'Gemini 2.5 Pro preview', organization: 'Google', category: 'Model release',
    summary: 'Google introduced a reasoning model positioned for advanced coding, science and multimodal tasks.',
    source: 'Google', sourceUrl: 'https://blog.google/technology/google-deepmind/gemini-model-thinking-updates-march-2025/', notable: true,
  },
  {
    id: 'qwen-3', date: '2025-04-29', title: 'Qwen3 open-weight family', organization: 'Alibaba / Qwen', category: 'Open weight',
    summary: 'Alibaba released a broad Qwen3 family including dense and mixture-of-experts models with permissive availability for research and development.',
    source: 'Qwen', sourceUrl: 'https://qwenlm.github.io/blog/qwen3/', openWeight: true, notable: true,
  },
  {
    id: 'thinking-machines-lab', date: '2025-02-18', title: 'Thinking Machines Lab launches', organization: 'Thinking Machines Lab', category: 'Research breakthrough',
    summary: 'Former OpenAI researchers announced a new lab focused on making AI systems more understandable, customizable and broadly capable.',
    source: 'Thinking Machines Lab', sourceUrl: 'https://thinkingmachines.ai/', notable: false,
  },
];

const westernModelWatchProviders = new Set([
  'OpenAI',
  'Anthropic',
  'Google DeepMind',
  'Mistral AI',
  'Microsoft',
  'Black Forest Labs',
  'xAI',
]);

function endWithPeriod(text: string): string {
  return `${text.trim().replace(/\.+$/, '')}.`;
}

// Weight is ignored on purpose: a release stays on the timeline after it leaves the roster.
const catalogReleaseEvents = modelCatalog.entries.flatMap((entry): TimelineEvent[] => {
  if (entry.disposition !== 'include' || entry.releaseDate === null || entry.releaseDate > modelCatalog.asOf) return [];
  const openWeight = /\bopen weights\b/i.test(entry.availability);
  return [{
    id: `model-watch-${entry.id}`,
    date: entry.releaseDate,
    title: entry.phrase,
    organization: entry.provider,
    category: entry.category === 'tools' ? 'Agents and tools' : openWeight ? 'Open weight' : 'Model release',
    summary: [`${entry.provider} released ${entry.phrase}`, `Access: ${entry.availability}`, entry.reason].map(endWithPeriod).join(' '),
    source: entry.provider,
    sourceUrl: entry.sourceUrl,
    openWeight,
    notable: true,
  }];
});

const catalogReleaseEventIds = new Set(catalogReleaseEvents.map((event) => event.id));

const archiveReleaseEvents: TimelineEvent[] = modelWatchArchive
  .filter((model) => (
    model.releaseDateSort?.startsWith('2026-')
    && westernModelWatchProviders.has(model.provider)
    && model.id !== 'grok-4-5'
    && !catalogReleaseEventIds.has(`model-watch-${model.id}`)
  ))
  .map((model) => ({
    id: `model-watch-${model.id}`,
    date: model.releaseDateSort!,
    title: model.name,
    organization: model.provider,
    category: model.lane.toLowerCase().includes('open-weight') ? 'Open weight' : 'Model release',
    summary: `${model.name} entered LongmontAI's 2026 Model Watch as a ${model.lane.toLowerCase()} release.`,
    source: model.sourceLabel,
    sourceUrl: model.sourceUrl,
    openWeight: model.lane.toLowerCase().includes('open-weight'),
    notable: true,
  }));

const additional2026ReleaseEvents: TimelineEvent[] = [
  {
    id: 'gpt-5-3-codex', date: '2026-02-05', title: 'GPT-5.3-Codex', organization: 'OpenAI', category: 'Model release',
    summary: 'OpenAI merged its flagship reasoning and coding lines into one agent model for long software tasks, released the same day as Claude Opus 4.6.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/introducing-gpt-5-3-codex/', notable: true,
  },
  {
    id: 'claude-sonnet-4-6', date: '2026-02-17', title: 'Claude Sonnet 4.6', organization: 'Anthropic', category: 'Model release',
    summary: 'Anthropic upgraded its mid-tier model across coding, computer use and office work, bringing it close to flagship quality at a lower price.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/news/claude-sonnet-4-6', notable: true,
  },
  {
    id: 'grok-4-20', date: '2026-02-17', title: 'Grok 4.20', organization: 'xAI', category: 'Model release',
    summary: 'xAI released a major Grok 4 update built around four AI agents that work on an answer together.',
    source: 'Epoch AI', sourceUrl: 'https://epoch.ai/models/grok-4-20', notable: true,
  },
  {
    id: 'gemma-4', date: '2026-04-02', title: 'Gemma 4', organization: 'Google DeepMind', category: 'Open weight',
    summary: 'Google released open models in four sizes, from 2B for phones to a 31B dense model, and the first Gemma family under the Apache 2.0 license.',
    source: 'Google', sourceUrl: 'https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/', openWeight: true, notable: true,
  },
  {
    id: 'muse-spark', date: '2026-04-08', title: 'Muse Spark', organization: 'Meta', category: 'Model release',
    summary: 'The first model from Meta Superintelligence Labs, a hosted multimodal reasoning model that powers the Meta AI app.',
    source: 'Meta AI', sourceUrl: 'https://ai.meta.com/blog/introducing-muse-spark-msl/', notable: true,
  },
  {
    id: 'claude-opus-4-7', date: '2026-04-16', title: 'Claude Opus 4.7', organization: 'Anthropic', category: 'Model release',
    summary: 'Anthropic improved its flagship on advanced software engineering, with the largest gains on the hardest tasks.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/news/claude-opus-4-7', notable: true,
  },
  {
    id: 'chatgpt-images-2', date: '2026-04-21', title: 'ChatGPT Images 2.0', organization: 'OpenAI', category: 'Model release',
    summary: 'OpenAI\'s image model gained visual reasoning, stronger multilingual support and more reliable text inside pictures.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/introducing-chatgpt-images-2-0/', notable: true,
  },
  {
    id: 'gemini-3-5-flash', date: '2026-05-19', title: 'Gemini 3.5 Flash', organization: 'Google DeepMind', category: 'Model release',
    summary: 'Google opened its Gemini 3.5 series at I/O with a fast model built for agents, which also powers Gemini Spark.',
    source: 'Google', sourceUrl: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/', notable: true,
  },
  {
    id: 'nemotron-3-ultra', date: '2026-06-04', title: 'Nemotron 3 Ultra', organization: 'NVIDIA', category: 'Open weight',
    summary: 'NVIDIA released an open-weight mixture-of-experts model with 550B parameters, 55B active, aimed at long-running agents.',
    source: 'NVIDIA', sourceUrl: 'https://developer.nvidia.com/blog/nvidia-nemotron-3-ultra-powers-faster-more-efficient-reasoning-for-long-running-agents/', openWeight: true, notable: true,
  },
  {
    id: 'glm-5-2', date: '2026-06-17', title: 'GLM-5.2', organization: 'Zhipu / GLM', category: 'Open weight',
    summary: 'Z.ai released an MIT-licensed open-weight model for long coding tasks. It was reported to beat GPT-5.5 on several coding benchmarks at about a sixth of the cost.',
    source: 'Z.ai on Hugging Face', sourceUrl: 'https://huggingface.co/blog/zai-org/glm-52-blog', openWeight: true, notable: true,
  },
  {
    id: 'claude-sonnet-5', date: '2026-06-30', title: 'Claude Sonnet 5', organization: 'Anthropic', category: 'Model release',
    summary: 'Anthropic\'s mid-tier model moved to the Claude 5 generation, with stronger agent work for coding and everyday professional tasks.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/news/claude-sonnet-5', notable: true,
  },
  {
    id: 'muse-spark-1-1', date: '2026-07-09', title: 'Muse Spark 1.1', organization: 'Meta', category: 'Model release',
    summary: 'Meta updated Muse Spark and opened it to developers through a public preview of the Meta Model API.',
    source: 'Meta AI', sourceUrl: 'https://ai.meta.com/blog/introducing-muse-spark-meta-model-api/', notable: true,
  },
  {
    id: 'inkling', date: '2026-07-15', title: 'Inkling', organization: 'Thinking Machines', category: 'Open weight',
    summary: 'Thinking Machines released its first open-weight model, a multimodal mixture of experts with 975B parameters, 41B active. Artificial Analysis ranked it the leading US open-weight model at launch.',
    source: 'Thinking Machines', sourceUrl: 'https://thinkingmachines.ai/news/introducing-inkling/', openWeight: true, notable: true,
  },
  {
    id: 'qwen-image-3', date: '2026-07-16', title: 'Qwen-Image 3.0', organization: 'Alibaba / Qwen', category: 'Model release',
    summary: 'Alibaba released a new generation of its image model aimed at practical design work as well as attractive pictures.',
    source: 'Qwen', sourceUrl: 'https://qwen.ai/blog?id=56cf5a94-052c-4e8f-8d9c-e05ff75a1133', notable: true,
  },
  {
    id: 'gemini-3-6-flash', date: '2026-07-21', title: 'Gemini 3.6 Flash', organization: 'Google DeepMind', category: 'Model release',
    summary: 'Google updated its workhorse model alongside the cheaper 3.5 Flash-Lite and the security-focused 3.5 Flash Cyber.',
    source: 'Google', sourceUrl: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-6-flash-3-5-flash-lite-3-5-flash-cyber/', notable: true,
  },
  {
    id: 'muse-spark-1-2', date: '2026-08-05', title: 'Muse Spark 1.2 and Muse Code', organization: 'Meta', category: 'Model release',
    summary: 'Meta paired a coding-focused model update with a terminal coding agent that keeps background agents running.',
    source: 'Meta AI', sourceUrl: 'https://research.meta.ai/blog/introducing-muse-code-and-muse-spark-1-2', notable: true,
  },
  {
    id: 'muse-glimmer', date: '2026-08-10', title: 'Muse Glimmer', organization: 'Meta', category: 'Open weight',
    summary: 'Meta released a 30B Apache-2.0 agent model designed to run on consumer hardware.',
    source: 'Meta AI', sourceUrl: 'https://research.meta.ai/blog/introducing-muse-glimmer-open-agentic-model', openWeight: true, notable: true,
  },
  {
    id: 'nemotron-3-5-lightning', date: '2026-08-11', title: 'Nemotron 3.5 Lightning', organization: 'NVIDIA', category: 'Open weight',
    summary: 'NVIDIA released an open 30B model with 3B active parameters for the fast, repetitive steps beneath a larger planning model.',
    source: 'NVIDIA', sourceUrl: 'https://blogs.nvidia.com/blog/nemotron-lightning-switchyard-rtx-dgx/', openWeight: true, notable: true,
  },
  {
    id: 'gemini-3-7-flash', date: '2026-08-13', title: 'Gemini 3.7 Flash', organization: 'Google DeepMind', category: 'Model release',
    summary: 'Google tuned its lower-cost workhorse for coding, web apps and agent loops.',
    source: 'Google', sourceUrl: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-3-7-flash/', notable: true,
  },
  {
    id: 'glm-5-3', date: '2026-08-14', title: 'GLM-5.3', organization: 'Zhipu / GLM', category: 'Open weight',
    summary: 'Z.ai launched a coding model whose cyber skills led it to hold back the weights for safety testing. After they were released, the US standards agency NIST called it the most cyber-capable open-weight model to date.',
    source: 'Z.ai', sourceUrl: 'https://z.ai/blog/glm-5.3', openWeight: true, notable: true,
  },
  {
    id: 'qwen-3-8-27b', date: '2026-08-14', title: 'Qwen3.8-27B', organization: 'Alibaba / Qwen', category: 'Open weight',
    summary: 'Alibaba released an Apache-2.0 vision-language model suited to private, local agents on capable hardware.',
    source: 'Qwen on Hugging Face', sourceUrl: 'https://huggingface.co/Qwen/Qwen3.8-27B', openWeight: true, notable: true,
  },
  {
    id: 'gemini-3-8-flash', date: '2026-09-02', title: 'Gemini 3.8 Flash', organization: 'Google DeepMind', category: 'Model release',
    summary: 'Google\'s third Flash update in six weeks improved coding and agent work. A cyber version went only to approved defenders.',
    source: 'Google', sourceUrl: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/3-8-flash-and-3-8-flash-cyber/', notable: true,
  },
  {
    id: 'swe-2', date: '2026-09-10', title: 'SWE-2', organization: 'Cognition', category: 'Model release',
    summary: 'The maker of Devin released its own coding model, which it says matches frontier rivals at a much lower cost per task.',
    source: 'Cognition', sourceUrl: 'https://cognition.com/blog/swe-2', notable: true,
  },
  {
    id: 'gpt-6-sol-luna', date: '2026-09-22', title: 'GPT-6 Sol and Luna', organization: 'OpenAI', category: 'Model release',
    summary: 'OpenAI brought GPT-6 methods to its mid-size and small models at half the promotional price of GPT-5.6. Luna later powered the Decisions API.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/introducing-gpt-6-sol-and-luna/', notable: true,
  },
  {
    id: 'eleven-v4', date: '2026-09-28', title: 'Eleven v4', organization: 'ElevenLabs', category: 'Model release',
    summary: 'ElevenLabs released a more expressive speech model with stronger voice cloning, plus a faster Turbo version for live agents.',
    source: 'ElevenLabs', sourceUrl: 'https://elevenlabs.io/blog/eleven-v4', notable: true,
  },
  {
    id: 'hy4-preview', date: '2026-08-28', title: 'Hy4 preview', organization: 'Tencent Hunyuan', category: 'Open weight',
    summary: 'Tencent released an Apache-2.0 770B/49B-active MoE preview with 1M context. Official API $0.834 / $0.042 cache hit / $2.501 per 1M tokens. Internal expert-panel scores are vendor-reported.',
    source: 'Tencent', sourceUrl: 'https://www.tencent.com/tencent-releases-and-open-sources-tencent-hy4-preview/', openWeight: true, notable: true,
  },

  {
    id: 'timesfm-3', date: '2026-08-31', title: 'TimesFM-3', organization: 'Google Research', category: 'Model release',
    summary: 'Google Research released TimesFM-3, a 330M zero-shot multivariate time-series foundation model with open weights.',
    source: 'Google Research', sourceUrl: 'https://research.google/blog/timesfm-3-a-zero-shot-foundation-model-for-multivariate-forecasting/', openWeight: true, notable: true,
  },
  {
    id: 'cohere-parse-v5', date: '2026-08-27', title: 'Cohere Parse (parse-v5.0)', organization: 'Cohere', category: 'Model release',
    summary: 'Cohere launched Parse, a document vision model that converts pages to Markdown at $1.50 per 1,000 pages.',
    source: 'Cohere', sourceUrl: 'https://cohere.com/blog/parse', notable: true,
  },
  {
    id: 'ibm-granite-4-2', date: '2026-08-25', title: 'Granite 4.2 and Granite Speech 5.0 Turbo CTC', organization: 'IBM', category: 'Open weight',
    summary: 'IBM released Apache-2.0 Granite 4.2 language models (3B/8B/30B) and a 470M on-device ASR model without an LLM backbone.',
    source: 'IBM Research', sourceUrl: 'https://research.ibm.com/blog/introducing-granite-4-2', openWeight: true, notable: true,
  },
  {
    id: 'openai-astra-ten-math-advances', date: '2026-08-01', title: 'Astra reports ten advances in mathematics and theoretical computer science', organization: 'OpenAI', category: 'Research breakthrough',
    summary: 'OpenAI reported that an internal Astra model resolved or materially advanced ten open problems, with humans preparing manuscripts and the model formalizing the arguments as Lean certificates. The claims remain subject to mathematical-community review and context.',
    source: 'OpenAI publication', sourceUrl: 'https://openai.com/index/ten-advances-in-mathematics/', notable: true,
  },
  {
    id: 'cursor-composer-2', date: '2026-03-19', title: 'Composer 2', organization: 'Cursor', category: 'Model release',
    summary: 'Cursor released Composer 2, an in-product coding model aimed at long-horizon software-engineering tasks, with standard and fast variants.',
    source: 'Cursor changelog', sourceUrl: 'https://cursor.com/changelog/composer-2', notable: true,
  },
  {
    id: 'cursor-composer-2-5', date: '2026-05-18', title: 'Composer 2.5', organization: 'Cursor', category: 'Model release',
    summary: 'Cursor updated its coding model with stronger long-horizon agent behavior and larger-scale reinforcement-learning training.',
    source: 'Cursor Composer announcements', sourceUrl: 'https://cursor.com/composer', notable: true,
  },
  {
    id: 'eleven-v3-ga', date: '2026-02-02', title: 'Eleven v3 generally available', organization: 'ElevenLabs', category: 'Model release',
    summary: 'ElevenLabs made its advanced text-to-speech model generally available, with improvements to stability and pronunciation of numbers and notation.',
    source: 'ElevenLabs', sourceUrl: 'https://elevenlabs.io/blog/eleven-v3-is-now-generally-available', notable: true,
  },
  {
    id: 'eleven-music-v2', date: '2026-05-26', title: 'Music v2', organization: 'ElevenLabs', category: 'Model release',
    summary: 'ElevenLabs released an updated music-generation model with stronger vocal, instrumental and multilingual control.',
    source: 'ElevenLabs', sourceUrl: 'https://elevenlabs.io/blog/introducing-music-v2', notable: true,
  },
  {
    id: 'grok-4-5', date: '2026-07-16', title: 'Grok 4.5', organization: 'xAI', category: 'Model release',
    summary: 'xAI released Grok 4.5 for coding, agentic tasks and knowledge work, with availability in Grok Build, Cursor and the API.',
    source: 'xAI', sourceUrl: 'https://x.ai/news/grok-4-5', notable: true,
  },
];

// Research, discoveries and tools, plus the few models that belong to those stories.
const milestone2026Events: TimelineEvent[] = [
  {
    id: 'nvidia-rubin-platform', date: '2026-01-05', title: 'NVIDIA Rubin platform', organization: 'NVIDIA', category: 'Compute',
    summary: 'NVIDIA introduced Rubin at CES, a six-chip platform it says cuts inference token cost by up to 10x and needs a quarter of the GPUs to train mixture-of-experts models compared with Blackwell.',
    source: 'NVIDIA', sourceUrl: 'https://nvidianews.nvidia.com/news/rubin-platform-ai-supercomputer', notable: true,
  },
  {
    id: 'claude-cowork', date: '2026-01-12', title: 'Claude Cowork', organization: 'Anthropic', category: 'Agents and tools',
    summary: 'Anthropic brought the agent behind Claude Code to non-programmers as a research preview that reads, edits and creates files in folders you choose on your computer.',
    source: 'Simon Willison', sourceUrl: 'https://simonwillison.net/2026/Jan/12/claude-cowork/', notable: true,
  },
  {
    id: 'alphagenome-nature', date: '2026-01-28', title: 'AlphaGenome published in Nature', organization: 'Google DeepMind', category: 'Paper',
    summary: 'The paper describes a model that reads up to one million DNA letters and predicts how variants affect gene regulation. It matched or beat the best external models on 24 of 26 variant-effect evaluations.',
    source: 'Google DeepMind', sourceUrl: 'https://deepmind.google/blog/alphagenome-ai-for-better-understanding-the-genome/', notable: true,
  },
  {
    id: 'project-genie', date: '2026-01-29', title: 'Project Genie', organization: 'Google DeepMind', category: 'Agents and tools',
    summary: 'Google opened its Genie 3 world model to US AI Ultra subscribers as an experimental prototype for sketching, exploring and remixing interactive worlds.',
    source: 'Google', sourceUrl: 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/project-genie/', notable: true,
  },
  {
    id: 'openclaw', date: '2026-01-30', title: 'OpenClaw', organization: 'OpenClaw / Peter Steinberger', category: 'Agents and tools',
    summary: 'The open-source personal agent first called Clawdbot, then Moltbot, took its lasting name after going viral. It runs on your own computer and works through chat apps, which made always-on agents a mainstream idea.',
    source: 'OpenClaw', sourceUrl: 'https://openclaw.ai/blog/introducing-openclaw', notable: true,
  },
  {
    id: 'codex-app', date: '2026-02-02', title: 'Codex app', organization: 'OpenAI', category: 'Agents and tools',
    summary: 'OpenAI released a macOS desktop app for running and supervising several coding agents at once.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/introducing-the-codex-app/', notable: true,
  },
  {
    id: 'claude-agent-teams', date: '2026-02-05', title: 'Agent teams build a C compiler', organization: 'Anthropic', category: 'Agents and tools',
    summary: 'Claude Code gained experimental agent teams. In Anthropic\'s demonstration, 16 Claude Opus 4.6 agents wrote a roughly 100,000-line C compiler in Rust that could build Linux, at a cost of just under $20,000.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/engineering/building-c-compiler', notable: true,
  },
  {
    id: 'seedance-2', date: '2026-02-12', title: 'Seedance 2.0', organization: 'ByteDance Seed', category: 'Model release',
    summary: 'ByteDance launched a video model that generates picture and sound together from text, image, audio and video inputs, with multi-shot clips up to 15 seconds.',
    source: 'ByteDance Seed', sourceUrl: 'https://seed.bytedance.com/en/blog/official-launch-of-seedance-2-0', notable: true,
  },
  {
    id: 'gpt-5-2-gluon-amplitudes', date: '2026-02-13', title: 'GPT-5.2 helps derive a gluon result', organization: 'OpenAI', category: 'Scientific insight',
    summary: 'GPT-5.2 Pro conjectured a formula for gluon scattering amplitudes long assumed to be zero, and an internal version proved it. The result was released as a preprint with physicists.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/new-result-theoretical-physics/', notable: true,
  },
  {
    id: 'perplexity-computer', date: '2026-02-25', title: 'Perplexity Computer', organization: 'Perplexity', category: 'Agents and tools',
    summary: 'Perplexity launched an agent that runs multi-step projects and routes each part of the work among 19 AI models.',
    source: 'Perplexity', sourceUrl: 'https://www.perplexity.ai/hub/blog/introducing-perplexity-computer', notable: true,
  },
  {
    id: 'gpt-5-4', date: '2026-03-05', title: 'GPT-5.4', organization: 'OpenAI', category: 'Model release',
    summary: 'OpenAI released its first general-purpose model with built-in computer use, working from screenshots with mouse and keyboard commands, plus a one-million-token context window.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/introducing-gpt-5-4/', notable: true,
  },
  {
    id: 'karpathy-autoresearch', date: '2026-03-07', title: 'autoresearch', organization: 'Andrej Karpathy', category: 'Agents and tools',
    summary: 'Karpathy open-sourced a small repository that lets an AI agent run its own language-model training experiments overnight on one GPU, a simple public example of AI doing AI research.',
    source: 'GitHub', sourceUrl: 'https://github.com/karpathy/autoresearch', notable: true,
  },
  {
    id: 'turboquant', date: '2026-03-24', title: 'TurboQuant', organization: 'Google Research', category: 'Research breakthrough',
    summary: 'Google Research described a compression method that it says shrinks a language model\'s working memory, the KV cache, by at least 6x without measurable accuracy loss.',
    source: 'Google Research', sourceUrl: 'https://research.google/blog/turboquant-redefining-ai-efficiency-with-extreme-compression/', notable: true,
  },
  {
    id: 'arc-agi-3', date: '2026-03-25', title: 'ARC-AGI-3', organization: 'ARC Prize Foundation', category: 'Research breakthrough',
    summary: 'The first fully interactive ARC benchmark drops agents into games with no instructions. At launch, people scored 100% and frontier AI scored below 1%.',
    source: 'ARC Prize', sourceUrl: 'https://arcprize.org/blog/arc-agi-3-launch', notable: true,
  },
  {
    id: 'claude-emotion-concepts', date: '2026-04-02', title: 'Emotion concepts inside Claude', organization: 'Anthropic', category: 'Research breakthrough',
    summary: 'Interpretability researchers found internal patterns for 171 emotion words in Claude Sonnet 4.5 and showed that they steer its behavior. Anthropic says this does not show that the model feels anything.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/research/emotion-concepts-function', notable: true,
  },
  {
    id: 'claude-mythos-preview', date: '2026-04-07', title: 'Claude Mythos Preview and Project Glasswing', organization: 'Anthropic', category: 'Model release',
    summary: 'Anthropic withheld a model able to find serious software vulnerabilities from general release and gave it to security partners first, setting a pattern for gated frontier models.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/project/glasswing', notable: true,
  },
  {
    id: 'claude-managed-agents', date: '2026-04-08', title: 'Claude Managed Agents', organization: 'Anthropic', category: 'Agents and tools',
    summary: 'Anthropic opened a public beta of a hosted service for building and running cloud agents, so developers no longer have to build the infrastructure themselves.',
    source: 'SiliconANGLE', sourceUrl: 'https://siliconangle.com/2026-04-08/anthropic-launches-claude-managed-agents-speed-ai-agent-development', notable: true,
  },
  {
    id: 'sony-ace-table-tennis', date: '2026-04-22', title: 'Ace beats elite table tennis players', organization: 'Sony AI', category: 'Paper',
    summary: 'A Nature paper reported that an autonomous robot won three of five matches against elite players under official rules. It lost both matches against professionals.',
    source: 'Sony AI', sourceUrl: 'https://ai.sony/news/sony-ai-announces-breakthrough-research-in-real-world-artificial-intelligence-and-robotics', notable: true,
  },
  {
    id: 'claude-dreaming', date: '2026-05-06', title: 'Dreaming for Claude Managed Agents', organization: 'Anthropic', category: 'Agents and tools',
    summary: 'Anthropic previewed dreaming, a scheduled process in which an agent reviews its past sessions and memory, merges duplicates, removes stale notes and finds patterns that help it improve.',
    source: 'Claude changelog', sourceUrl: 'https://claude.com/changelog/managed-agents-dreaming-preview', notable: true,
  },
  {
    id: 'natural-language-autoencoders', date: '2026-05-07', title: 'Natural Language Autoencoders', organization: 'Anthropic', category: 'Research breakthrough',
    summary: 'Anthropic trained Claude to translate its internal activations into readable text, scored by how well a second copy can rebuild the original. The explanations can still be wrong.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/research/natural-language-autoencoders', notable: true,
  },
  {
    id: 'interaction-models', date: '2026-05-11', title: 'Interaction models', organization: 'Thinking Machines', category: 'Research breakthrough',
    summary: 'Thinking Machines previewed models that work in 200-millisecond micro-turns, so the AI can listen, watch, speak and use tools at the same time instead of waiting for its turn.',
    source: 'Thinking Machines', sourceUrl: 'https://thinkingmachines.ai/blog/interaction-models/', notable: true,
  },
  {
    id: 'gemini-spark', date: '2026-05-19', title: 'Gemini Spark', organization: 'Google', category: 'Agents and tools',
    summary: 'Google announced a personal agent at I/O that keeps working in the cloud when your devices are off and can take tasks by email.',
    source: 'TechCrunch', sourceUrl: 'https://techcrunch.com/2026/05/19/google-introduces-gemini-spark-a-24-7-agentic-assistant-with-gmail-integration/', notable: true,
  },
  {
    id: 'erdos-unit-distance', date: '2026-05-20', title: 'AI disproves the Erdős unit distance conjecture', organization: 'OpenAI', category: 'Research breakthrough',
    summary: 'An internal OpenAI model found a family of counterexamples to a geometry conjecture posed in 1946. Outside mathematicians checked the proof and wrote a companion paper.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/model-disproves-discrete-geometry-conjecture/', notable: true,
  },
  {
    id: 'alphaproof-nexus', date: '2026-05-21', title: 'AlphaProof Nexus', organization: 'Google DeepMind', category: 'Paper',
    summary: 'DeepMind paired language models with the Lean proof checker and resolved 9 of 353 open Erdős problems, two of them open for 56 years, for a few hundred dollars per problem.',
    source: 'arXiv', sourceUrl: 'https://arxiv.org/abs/2605.22763', notable: true,
  },
  {
    id: 'claude-dynamic-workflows', date: '2026-05-28', title: 'Dynamic workflows in Claude Code', organization: 'Anthropic', category: 'Agents and tools',
    summary: 'Claude Code learned to write its own orchestration script for a task and split the work across many subagents.',
    source: 'Anthropic', sourceUrl: 'https://claude.com/blog/introducing-dynamic-workflows-in-claude-code', notable: true,
  },
  {
    id: 'j-space', date: '2026-07-06', title: 'J-space: a global workspace inside Claude', organization: 'Anthropic', category: 'Research breakthrough',
    summary: 'Using a new tool called the J-lens, researchers found a small internal space where Claude holds concepts it can report on and reason with before it writes them. It emerged in training. Anthropic says it is not evidence of experience.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/research/global-workspace', notable: true,
  },
  {
    id: 'chatgpt-work', date: '2026-07-09', title: 'ChatGPT Work', organization: 'OpenAI', category: 'Agents and tools',
    summary: 'OpenAI introduced an agent for longer professional tasks and merged the Codex app into a new ChatGPT desktop app.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/chatgpt-for-your-most-ambitious-work', notable: true,
  },
  {
    id: 'jacobian-counterexample', date: '2026-07-20', title: 'Counterexample to the Jacobian conjecture', organization: 'Anthropic / Levent Alpöge', category: 'Research breakthrough',
    summary: 'Mathematician Levent Alpöge used Claude Fable 5 to find a three-dimensional counterexample to a 1939 conjecture, later checked independently. The two-dimensional case remains open.',
    source: 'Smithsonian Magazine', sourceUrl: 'https://www.smithsonianmag.com/smart-news/ai-disproves-a-decades-old-mathematical-idea-the-biggest-conjecture-that-the-tech-has-played-a-role-in-yet-180989189/', notable: true,
  },
  {
    id: 'riemann-zeta-critical-line', date: '2026-08-10', title: 'Claude raises a bound on Riemann zeta zeros', organization: 'Anthropic', category: 'Research breakthrough',
    summary: 'A research version of Claude raised the proven share of zeta zeros on the critical line from 41.6% to 67.2%, with a Lean formalization. It was a step toward the Riemann hypothesis, not a proof of it.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/research/riemann-zeta', notable: true,
  },
  {
    id: 'grok-bot-beta', date: '2026-08-11', title: 'Grok Bot early beta', organization: 'xAI', category: 'Agents and tools',
    summary: 'xAI launched always-on agents that each get their own cloud computer and finish work in real tools.',
    source: 'xAI', sourceUrl: 'https://x.ai/news/introducing-grok-bot', notable: true,
  },
  {
    id: 'fermat-formalized', date: '2026-09-04', title: 'Fermat\'s Last Theorem formalized', organization: 'Anthropic', category: 'Research breakthrough',
    summary: 'Anthropic said a research model wrote a computer-checked Lean proof of Fermat\'s Last Theorem in 11 days. The mathematics was already known; the advance was translating it into a form a computer can verify.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/research/formalizing-fermats-last-theorem', notable: true,
  },
  {
    id: 'navier-stokes-claim', date: '2026-09-08', title: 'OpenAI claims a Navier–Stokes result', organization: 'OpenAI', category: 'Research breakthrough',
    summary: 'OpenAI said an unreleased model proved that smooth fluid flow under a smooth force can break down in finite time, one form of a Millennium Prize problem. The claim drew sharp criticism, and a preprint disputed whether the computer-checked version matches the written paper.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/navier-stokes-solution/', notable: true,
  },
  {
    id: 'alphagenome-atlas', date: '2026-09-08', title: 'AlphaGenome Atlas', organization: 'Google DeepMind', category: 'Scientific insight',
    summary: 'DeepMind released predicted molecular effects for all 9 billion possible single-letter changes in the human genome.',
    source: 'Google DeepMind', sourceUrl: 'https://deepmind.google/blog/alphagenome-atlas-a-predictive-map-of-every-possible-dna-letter-change-in-the-human-genome/', notable: true,
  },
  {
    id: 'meta-muse-agent', date: '2026-09-08', title: 'Muse personal agent', organization: 'Meta', category: 'Agents and tools',
    summary: 'Meta launched its first personal agent for long-running tasks, reachable through WhatsApp, the Muse apps and the web.',
    source: 'Meta', sourceUrl: 'https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/', notable: true,
  },
  {
    id: 'helix-2-5', date: '2026-09-17', title: 'Helix 2.5 works in 30 unseen homes', organization: 'Figure', category: 'Research breakthrough',
    summary: 'Figure reported that pretraining on human-behavior data raised its humanoid\'s full-task success in homes it had never seen from 9% to 56%. This is a company evaluation of three household tasks.',
    source: 'Figure', sourceUrl: 'https://www.figure.ai/news/helix-2-5-zero-shot-30-home-generalization', notable: true,
  },
  {
    id: 'claude-novel-enzyme-system', date: '2026-09-23', title: 'Claude finds a new enzyme system', organization: 'Anthropic', category: 'Scientific insight',
    summary: 'Claude agents searching DNA databases found viral enzymes linked to CRISPR-like repeats. Human scientists ran the lab work, and the system\'s function is still unknown.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/research/claude-discovers-novel-enzyme-system', notable: true,
  },
  {
    id: 'decisions-api', date: '2026-10-06', title: 'Decision models go mainstream: the Decisions API', organization: 'OpenAI', category: 'Agents and tools',
    summary: 'Three weeks after TypeSafe\'s Jev introduced the category, OpenAI opened a public beta for models that answer instead of write, returning a probability for each allowed answer. Liquid AI and Microsoft shipped their own the same week.',
    source: 'OpenAI', sourceUrl: 'https://developers.openai.com/api/docs/guides/decisions', notable: true,
  },
  {
    id: 'openai-math-collection', date: '2026-10-06', title: 'OpenAI releases 372 families of math results', organization: 'OpenAI', category: 'Research breakthrough',
    summary: 'An unreleased model worked through about 4,000 problems. OpenAI published the results openly, withdrew three write-ups within a day, and said about 42% of the main results were verified in Lean.',
    source: 'OpenAI on GitHub', sourceUrl: 'https://github.com/openai/math', notable: true,
  },
  {
    id: 'personal-agent-protocol', date: '2026-10-06', title: 'Personal Agent Protocol', organization: 'Sierra and Meta', category: 'Agents and tools',
    summary: 'The companies proposed an open standard for how a customer\'s AI agent identifies itself to a business and what it may do there.',
    source: 'Sierra', sourceUrl: 'https://sierra.ai/blog/introducing-personal-agent-protocol', notable: true,
  },
  {
    id: 'claude-motion', date: '2026-10-08', title: 'Claude Motion', organization: 'Anthropic', category: 'Agents and tools',
    summary: 'Anthropic released a beta that makes short animated videos by writing code, so every word, number and timing stays editable.',
    source: 'Anthropic', sourceUrl: 'https://claude.com/resources/articles/dashboards-and-motion', notable: true,
  },
  {
    id: 'gemini-agent-work', date: '2026-10-08', title: 'Gemini agent for work', organization: 'Google', category: 'Agents and tools',
    summary: 'Google introduced a workplace agent with its own company account, email address, spending limits and audit trail.',
    source: 'Google Cloud', sourceUrl: 'https://cloud.google.com/blog/products/ai-machine-learning/welcome-to-gemini-at-work-2026', notable: true,
  },
  {
    id: 'landau-siegel-zeros', date: '2026-10-19', title: 'Mathematicians work through the Landau–Siegel proof', organization: 'OpenAI / Terence Tao', category: 'Research breakthrough',
    summary: 'Terence Tao published a sketch of an OpenAI model\'s argument that Landau–Siegel zeros do not exist, as other mathematicians posted explicit and simpler versions. The question had been open for nearly a century.',
    source: 'Terence Tao', sourceUrl: 'https://terrytao.wordpress.com/2026/10/19/a-sketch-of-the-proof-of-non-existence-of-siegel-zeroes/', notable: true,
  },
  {
    id: 'claude-duet', date: '2026-10-21', title: 'Claude Duet', organization: 'Anthropic', category: 'Agents and tools',
    summary: 'Anthropic opened a research preview of a proactive agent that keeps working in the cloud while you are away and uses your Claude memory.',
    source: 'Anthropic', sourceUrl: 'https://claude.com/product/claude-duet', notable: true,
  },
  {
    id: 'exponential-time-hypothesis', date: '2026-10-26', title: 'Labs report refuting the Exponential Time Hypothesis', organization: 'OpenAI and Anthropic', category: 'Research breakthrough',
    summary: 'Within hours of each other, both labs posted AI-produced refutations of a central assumption about how fast hard logic problems can be solved. Neither implies a practical speedup.',
    source: 'Anthropic on GitHub', sourceUrl: 'https://github.com/anthropics/formal-math/tree/main/eth', notable: true,
  },
  {
    id: 'autodna-lab', date: '2026-11-04', title: 'AutoDNA, an AI-run wet lab', organization: 'Shanghai Jiao Tong University and collaborators', category: 'Paper',
    summary: 'A Nature paper described a system that runs more than 20 types of lab instrument across more than 11,000 steps, with people only restocking supplies. It was tested on four applications.',
    source: 'Nature', sourceUrl: 'https://www.nature.com/articles/s41586-026-11228-6', notable: true,
  },
  {
    id: 'agent-memory-dreaming', date: '2026-11-06', title: 'How dreaming improves agent memory', organization: 'Anthropic', category: 'Research breakthrough',
    summary: 'Anthropic\'s study of agent memory showed dreaming correcting wrong notes against the record and building a linked wiki. With search, the wiki raised scores on 25 company-document questions from 53% to 61%.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/research/components-of-agent-memory', notable: true,
  },
  {
    id: 'riemann-hypothesis-proof', date: '2026-11-20', title: 'Computer-checked proof of the Riemann hypothesis', organization: 'Anthropic / Levent Alpöge', category: 'Research breakthrough',
    summary: 'Levent Alpöge, working with Claude, announced a Lean proof of the most famous open problem in mathematics, posed in 1859. The Lean community has confirmed it is correct. Human understanding of its 17 million lines is still under way.',
    source: 'Lean community', sourceUrl: 'https://leanprover-community.github.io/blog/posts/riemann-hypothesis/', notable: true,
  },
  {
    id: 'medchembench', date: '2026-11-20', title: 'MedChemBench', organization: 'OpenAI', category: 'Research breakthrough',
    summary: 'OpenAI published a medicinal-chemistry test built from 99 research problems. GPT-6.2 Astra earned 84.5% of the credit, but OpenAI says the results do not show that models can discover new drugs.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/introducing-medchembench/', notable: true,
  },
  {
    id: 'perplexity-and-intelligence', date: '2026-11-22', title: 'Perplexity and Intelligence', organization: 'OpenAI', category: 'Forecast',
    summary: 'OpenAI\'s chief scientist argued that text-prediction error tracks capability and forecast an avalanche of advances as soon as 2027. Anthropic replied that this score alone does not determine what a model can do.',
    source: 'OpenAI', sourceUrl: 'https://openai.com/index/perplexity-and-intelligence/', notable: true,
  },
  {
    id: 'anthropic-lattice-papers', date: '2026-11-30', title: 'Lattice cryptography papers', organization: 'Anthropic', category: 'Paper',
    summary: 'Anthropic published results, found by an internal Claude model, on the math behind newer encryption. NIST and outside reviewers said the attack is far from practical and that post-quantum standards still hold.',
    source: 'Anthropic on GitHub', sourceUrl: 'https://github.com/anthropics/formal-math/blob/main/lattices/README.md', notable: true,
  },
  {
    id: 'joint-cryptography-statement', date: '2026-12-05', title: 'AI finds weaknesses in widely used cryptography', organization: 'Anthropic and OpenAI', category: 'Research breakthrough',
    summary: 'Both labs said unreleased models had separately found weaknesses in some of the cryptography protecting the internet. They told the US government first and withheld the details. Post-quantum standards are not affected.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/news/joint-statement-cryptography', notable: true,
  },
  {
    id: 'beal-conjecture-claim', date: '2026-12-14', title: 'OpenAI claims a proof of Beal\'s conjecture', organization: 'OpenAI', category: 'Research breakthrough',
    summary: 'OpenAI published a 45-page paper and a separate Lean proof, both credited to an unreleased model. The Lean proof uses a different argument, and mathematicians have not yet reviewed the written one.',
    source: 'DataCamp', sourceUrl: 'https://www.datacamp.com/blog/beals-conjecture', notable: true,
  },
  {
    id: 'physical-intelligence-pi1', date: '2026-12-16', title: 'π1 keeps robots on task for minutes', organization: 'Physical Intelligence', category: 'Research breakthrough',
    summary: 'Physical Intelligence reported a physical task horizon of just under 7 minutes, up from 39 seconds for the model it released eight months earlier. The company ran the evaluation itself.',
    source: 'Physical Intelligence', sourceUrl: 'https://www.pi.website/pi1', notable: true,
  },
  {
    id: 'science-breakthrough-ai-math', date: '2026-12-17', title: 'AI in math is Breakthrough of the Year', organization: 'Science', category: 'Research breakthrough',
    summary: 'The journal Science gave its 2026 award to the AI revolution in mathematics, while warning that many proofs were released without peer review.',
    source: 'Science', sourceUrl: 'https://www.science.org/content/article/breakthrough-2026', notable: true,
  },
  {
    id: 'claude-conjectures', date: '2026-12-17', title: 'Claude Conjectures', organization: 'Anthropic', category: 'Scientific insight',
    summary: 'Claude agents combed public genomics data for candidate discoveries. Anthropic published several hundred and set aside up to $100 million in grants to test them. None is confirmed by experiment yet.',
    source: 'Anthropic', sourceUrl: 'https://www.anthropic.com/conjectures', notable: true,
  },
];

const chineseProviderSourceUrls: Record<ChineseModelProvider, string> = {
  MiniMax: 'https://www.minimax.io/news',
  DeepSeek: 'https://github.com/deepseek-ai',
  'Moonshot / Kimi': 'https://huggingface.co/moonshotai',
  'Alibaba / Qwen': 'https://qwenlm.github.io/blog/',
  'Zhipu / GLM': 'https://github.com/zai-org',
  '01.AI / Yi': 'https://huggingface.co/01-ai',
};

function chineseReleaseToTimelineEvent(release: ChineseModelRelease): TimelineEvent {
  return {
    id: `chinese-${release.date}-${release.provider}-${release.release}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    date: release.date,
    title: release.release,
    organization: release.provider,
    category: 'Open weight',
    summary: 'Tracked in LongmontAI\'s Chinese model release dataset. This release-series entry preserves the current editorial timeline data for continued weekly expansion.',
    source: release.source,
    sourceUrl: release.sourceUrl ?? chineseProviderSourceUrls[release.provider],
    openWeight: true,
    notable: true,
  };
}

export const timelineEvents = [
  ...historicTimelineEvents,
  ...catalogReleaseEvents,
  ...archiveReleaseEvents,
  ...additional2026ReleaseEvents,
  ...milestone2026Events,
  ...chineseModelReleases.map(chineseReleaseToTimelineEvent),
]
  .sort((left, right) => left.date.localeCompare(right.date));

export const timelineOrganizations = Array.from(new Set(timelineEvents.map((event) => event.organization))).sort();
