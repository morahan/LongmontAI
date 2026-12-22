// The meetup poll's questions live only on the server. Clients render whatever
// the state API returns, so wording changes never need a frontend deploy.

function option(id, label, detail) {
  return detail ? { id, label, detail } : { id, label };
}

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

export const POLL_QUESTIONS = deepFreeze([
  {
    id: 'q1',
    prompt: 'Which 2026 promise actually held up in your own work?',
    kind: 'multi',
    options: [
      option('agents', 'Agents that do real work', 'tools and harnesses that run longer tasks end to end'),
      option('open-weights', 'Open weights you can actually run', 'capable models you can host and fine-tune yourself'),
      option('physical-ai', 'Physical AI', 'robotics and embodied models leaving the demo stage'),
      option('cheaper-inference', 'Cheaper, faster inference', 'chip and serving gains that changed what is affordable'),
      option('multimodal', 'Multimodal by default', 'audio, video, and image understanding in everyday workflows'),
    ],
  },
  {
    id: 'q2',
    prompt: 'Which model have you found most helpful?',
    kind: 'multi',
    options: [
      option('claude', 'Claude'),
      option('openai', 'OpenAI'),
      option('muse', 'Muse'),
      option('grok', 'Grok'),
      option('open-weight', 'Open weight models'),
    ],
  },
  {
    id: 'q3',
    prompt: 'For returning attendees: what have you found most helpful at these meetups?',
    kind: 'multi',
    options: [
      option('demos', 'Demos'),
      option('weekly-recaps', 'Weekly recaps'),
      option('trajectory', 'AI trajectory discussions'),
      option('evals', 'Evals'),
      option('general-discussion', 'General discussion'),
    ],
  },
  {
    id: 'q4',
    prompt: 'How are you personally using AI?',
    kind: 'multi',
    options: [
      option('productivity', 'Personal productivity'),
      option('health', 'Health'),
      option('finances', 'Finances'),
      option('business', 'Business'),
      option('creative', 'Creative projects'),
      option('learning', 'Learning & curiosity'),
    ],
  },
  {
    // A doom-to-abundance scale with no neutral midpoint; the order is the scale.
    id: 'q5',
    prompt: "AI's future: doom or abundance — where do you land?",
    kind: 'single',
    options: [
      option('pessimistic', 'Pessimistic'),
      option('nervous', 'Nervous'),
      option('optimistic', 'Optimistic'),
      option('excited', 'Excited'),
    ],
  },
  {
    id: 'q6',
    prompt: 'How can I improve the meetups?',
    subtitle: 'Or what did you enjoy about the meetups?',
    kind: 'multi',
    options: [
      option('more-demos', 'More demos'),
      option('less-demos', 'Less demos'),
      option('more-discussion', 'More discussion'),
      option('less-discussion', 'Less discussion'),
      option('more-charts', 'More charts'),
      option('less-charts', 'Less charts'),
      option('weekly', 'Meet every week', 'increase the cadence from once every other week to weekly'),
      option('guest-speakers', 'More guest speakers'),
      option('hands-on', 'Hands-on build time'),
      option('show-and-tell', 'Attendee show-and-tell'),
      option('technical-dives', 'Deeper technical dives'),
      option('social-time', 'More social / networking time'),
    ],
  },
]);

const BY_ID = new Map(POLL_QUESTIONS.map((question) => [question.id, question]));

export function findQuestion(id) {
  return typeof id === 'string' ? BY_ID.get(id) ?? null : null;
}
