// Types
export * from './types';

import { Edition } from './types';

// Import markdown files as raw text
import article_2026_12_09_slowing_down_shipping_on from './2026.12.09-slowing-down-shipping-on.md?raw';
import article_2026_11_25_chatbot_to_teammate from './2026.11.25-chatbot-to-teammate.md?raw';
import article_2026_11_11_promised_weights_gated_agents from './2026.11.11-promised-weights-gated-agents.md?raw';
import article_2026_10_28_opening_the_books from './2026.10.28-opening-the-books.md?raw';
import article_2026_10_14_sense_of_wonder from './2026.10.14-sense-of-wonder.md?raw';
import article_2026_09_30_agents_bots_dots from './2026.09.30-agents-bots-dots.md?raw';
import article_2026_09_02_host_then_cheap_stack from './2026.09.02-host-then-cheap-stack.md?raw';
import article_2026_09_16_astra_then_projects from './2026.09.16-astra-then-projects.md?raw';
import article_2026_08_19_work_keeps_running from './2026.08.19-work-keeps-running.md?raw';
import article_2026_08_05_signal_routing from './2026.08.05-signal-routing.md?raw';
import article_2026_07_08_models_as_munitions from './2026.07.08.md?raw';
import article_2026_07_22_efficiency_frontier from './2026.07.22-efficiency-frontier.md?raw';
import article_2026_06_24_fable_fallout from './2026.06.24-fable-fallout.md?raw';
import article_2026_06_10 from './2026.06.10.md?raw';
import article_2026_05_27 from './2026.05.27.md?raw';
import article_2026_05_27_custom_apps from './2026.05.27-custom-apps.md?raw';
import article_2026_04_29 from './2026.04.29.md?raw';
import article_2026_04_15 from './2026.04.15.md?raw';
import article_2026_02_18 from './2026.02.18.md?raw';
import article_2026_02_04 from './2026.02.04.md?raw';
import article_2026_01_21 from './2026.01.21.md?raw';
import article_2026_01_07 from './2026.01.07.md?raw';
import article_2025_11_26 from './2025.11.26.md?raw';
import article_2025_11_20 from './2025.11.20.md?raw';

// Simple browser-compatible frontmatter parser
function parseFrontmatter(raw: string): { data: Record<string, string>; content: string } {
  const frontmatterRegex = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/;
  const match = raw.match(frontmatterRegex);

  if (!match) {
    return { data: {}, content: raw };
  }

  const [, frontmatterStr, content] = match;
  const data: Record<string, string> = {};

  // Parse YAML-like frontmatter (simple key: value pairs)
  frontmatterStr.split('\n').forEach(line => {
    const colonIndex = line.indexOf(':');
    if (colonIndex > 0) {
      const key = line.substring(0, colonIndex).trim();
      let value = line.substring(colonIndex + 1).trim();
      // Remove surrounding quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      data[key] = value;
    }
  });

  return { data, content };
}

// Parse markdown with frontmatter into Edition objects
function parseMarkdownToEdition(raw: string): Edition {
  const { data, content } = parseFrontmatter(raw);
  return {
    id: data.id,
    date: data.date,
    publishAt: data.publishAt,
    title: data.title,
    summary: data.summary,
    markdownContent: content,
  };
}

// Combined editions array (newest first)
export const editions: Edition[] = [
  parseMarkdownToEdition(article_2026_12_09_slowing_down_shipping_on),
  parseMarkdownToEdition(article_2026_11_25_chatbot_to_teammate),
  parseMarkdownToEdition(article_2026_11_11_promised_weights_gated_agents),
  parseMarkdownToEdition(article_2026_10_28_opening_the_books),
  parseMarkdownToEdition(article_2026_10_14_sense_of_wonder),
  parseMarkdownToEdition(article_2026_09_30_agents_bots_dots),
  parseMarkdownToEdition(article_2026_09_16_astra_then_projects),
  parseMarkdownToEdition(article_2026_09_02_host_then_cheap_stack),
  parseMarkdownToEdition(article_2026_08_19_work_keeps_running),
  parseMarkdownToEdition(article_2026_08_05_signal_routing),
  parseMarkdownToEdition(article_2026_07_22_efficiency_frontier),
  parseMarkdownToEdition(article_2026_07_08_models_as_munitions),
  parseMarkdownToEdition(article_2026_06_24_fable_fallout),
  parseMarkdownToEdition(article_2026_06_10),
  parseMarkdownToEdition(article_2026_05_27),
  parseMarkdownToEdition(article_2026_05_27_custom_apps),
  parseMarkdownToEdition(article_2026_04_29),
  parseMarkdownToEdition(article_2026_04_15),
  parseMarkdownToEdition(article_2026_02_18),
  parseMarkdownToEdition(article_2026_02_04),
  parseMarkdownToEdition(article_2026_01_21),
  parseMarkdownToEdition(article_2026_01_07),
  parseMarkdownToEdition(article_2025_11_26),
  parseMarkdownToEdition(article_2025_11_20),
];
