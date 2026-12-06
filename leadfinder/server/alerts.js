import { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } from "./config.js";

const DEV_WORDS = [
  "developer",
  "engineer",
  "software",
  "programmer",
  "full stack",
  "fullstack",
  "full-stack",
  "frontend",
  "front-end",
  "backend",
  "back-end",
  "web",
  "node",
  "react",
  "javascript",
  "typescript",
  "postgres",
];

const LEVEL_WORDS = [
  "junior",
  "entry level",
  "entry-level",
  "graduate",
  "intern",
  "trainee",
  "apprentice",
  "contract",
  "freelance",
];

const EXCLUDE_WORDS = [
  "senior",
  "sr.",
  "lead",
  "principal",
  "staff",
  "head of",
  "director",
  "manager",
  "architect",
];

export function matchesAlert(lead) {
  const title = (lead.title || "").toLowerCase();
  const hasDev = DEV_WORDS.some((word) => title.includes(word));
  const hasLevel = LEVEL_WORDS.some((word) => title.includes(word));
  const hasExclude = EXCLUDE_WORDS.some((word) => title.includes(word));
  return hasDev && hasLevel && !hasExclude;
}

let telegramSkippedLogged = false;

export async function sendTelegram(text) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    if (!telegramSkippedLogged) {
      console.log("Telegram not configured, skipping");
      telegramSkippedLogged = true;
    }
    return false;
  }

  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text,
        disable_web_page_preview: true,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`Telegram send failed: ${res.status} ${body}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Telegram send error:", err);
    return false;
  }
}

export async function alertNewLeads(leads) {
  try {
    const matched = leads.filter(matchesAlert);
    if (matched.length === 0) return;

    const maxSend = 10;
    const toSend = matched.slice(0, maxSend);
    const extras = matched.length - maxSend;

    for (let i = 0; i < toSend.length; i++) {
      const lead = toSend[i];
      const text = `New ${lead.type}: ${lead.title}\n${lead.company} (${lead.source})\n${lead.url}`;
      await sendTelegram(text);
      if (i < toSend.length - 1) {
        await new Promise((r) => setTimeout(r, 1200));
      }
    }

    if (extras > 0) {
      await sendTelegram(`+${extras} more matched, check the dashboard`);
    }
  } catch (err) {
    console.error("alertNewLeads error:", err);
  }
}