import { fetchRemotive } from "./fetchers/remotive.js";
import { fetchArbeitnow } from "./fetchers/arbeitnow.js";

const sources = [
  { name: "remotive", fetch: fetchRemotive },
  { name: "arbeitnow", fetch: fetchArbeitnow },
];

for (const source of sources) {
  const jobs = await source.fetch();
  console.log(`\n${source.name}: ${jobs.length} jobs`);
  console.log(
    jobs.slice(0, 5).map(({ company, title, url, posted_at }) => ({
      company,
      title,
      url,
      posted_at,
    })),
  );
}
