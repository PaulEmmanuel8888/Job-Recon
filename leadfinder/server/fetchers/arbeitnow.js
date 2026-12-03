export async function fetchArbeitnow() {
  try {
    const response = await fetch("https://www.arbeitnow.com/api/job-board-api");

    if (!response.ok) {
      console.error("arbeitnow fetch failed: status", response.status);
      return [];
    }

    const json = await response.json();
    const jobs = Array.isArray(json.data) ? json.data : [];

    return jobs
      .filter((job) => job.remote === true)
      .map((job) => ({
        company: (job.company_name || "").trim(),
        title: (job.title || "").trim(),
        url: job.url,
        source: "arbeitnow",
        type: "job",
        description: job.description,
        posted_at: new Date(job.created_at * 1000).toISOString(),
      }));
  } catch (err) {
    console.error("arbeitnow fetch failed:", err);
    return [];
  }
}
