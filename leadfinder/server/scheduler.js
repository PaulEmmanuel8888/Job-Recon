import cron from "node-cron";
import { fetchRemotive } from "./fetchers/remotive.js";
import { fetchArbeitnow } from "./fetchers/arbeitnow.js";
import { saveLeads } from "./leadsStore.js";
import { alertNewLeads } from "./alerts.js";

const running = new Set();

async function runSource(name, fetchFn) {
  if (running.has(name)) {
    return;
  }
  running.add(name);
  try {
    const jobs = await fetchFn();
    const inserted = await saveLeads(jobs);
    console.log(
      `[${new Date().toISOString()}] ${name}: fetched ${jobs.length}, new ${inserted.length}`,
    );
    await alertNewLeads(inserted);
  } catch (err) {
    console.error(`scheduler: ${name} failed:`, err);
  } finally {
    running.delete(name);
  }
}

export function startScheduler() {
  runSource("arbeitnow", fetchArbeitnow);
  runSource("remotive", fetchRemotive);
  cron.schedule("*/20 * * * *", () => {
    runSource("arbeitnow", fetchArbeitnow);
  });
  cron.schedule("0 */6 * * *", () => {
    runSource("remotive", fetchRemotive);
  });
  console.log(
    "Scheduler started: arbeitnow every 20 min, remotive every 6 hours",
  );
}
