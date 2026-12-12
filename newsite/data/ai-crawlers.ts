// AI crawlers named in robots.txt. A bot that matches a named group ignores the "*" group,
// so app/robots.ts repeats the /api/ rule for each one.
// search: fetch pages to answer a user's question (keep allowed for AI visibility).
// training: collect pages for model training. Owner's call; allowed by default.
export const allowTraining = true;

export const aiCrawlers = {
  search: ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"],
  training: ["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot"],
} as const;
