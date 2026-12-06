import { fetchRemotive } from "./fetchers/remotive.js";
import { fetchArbeitnow } from "./fetchers/arbeitnow.js";
import { saveLeads } from "./leadsStore.js";
import pool from "./db.js";

const sources = [
  { name: "remotive", fetch: fetchRemotive },
  { name: "arbeitnow", fetch: fetchArbeitnow },
];

let totalNew = 0;

for (const source of sources) {
  const jobs = await source.fetch();
  const inserted = await saveLeads(jobs);
  totalNew += inserted.length;
  console.log(`${source.name}: fetched ${jobs.length}, new ${inserted.length}`);
}

console.log(`Total new leads: ${totalNew}`);
await pool.end();