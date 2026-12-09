// A visitor sent by an AI assistant usually arrives with a Referer but no
// ?utm_source=. This turns the referring site's name into a short source
// label such as "ai-chatgpt". Only the assistant's name is kept, never the
// address the visitor came from.
const AI_HOSTS: [string, string][] = [
  ["chatgpt.com", "ai-chatgpt"],
  ["chat.openai.com", "ai-chatgpt"],
  ["perplexity.ai", "ai-perplexity"],
  ["copilot.microsoft.com", "ai-copilot"],
  ["gemini.google.com", "ai-gemini"],
  ["claude.ai", "ai-claude"],
  ["meta.ai", "ai-meta"],
  ["grok.com", "ai-grok"],
  ["chat.deepseek.com", "ai-deepseek"],
  ["chat.mistral.ai", "ai-mistral"],
  ["you.com", "ai-you"],
  ["phind.com", "ai-phind"],
];

export function aiSourceFromReferer(referer: string | null | undefined): string {
  if (!referer) return "";
  let host = "";
  try {
    host = new URL(referer).hostname.toLowerCase();
  } catch {
    return "";
  }
  const hit = AI_HOSTS.find(([domain]) => host === domain || host.endsWith("." + domain));
  return hit ? hit[1] : "";
}
