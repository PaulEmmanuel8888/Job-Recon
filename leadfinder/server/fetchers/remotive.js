export async function fetchRemotive() {
  try {
    const res = await fetch(
      'https://remotive.com/api/remote-jobs?category=software-dev&limit=100'
    );
    if (!res.ok) {
      console.log(res.status);
      return [];
    }
    const data = await res.json();
    return data.jobs.map((job) => ({
      company: job.company_name,
      title: job.title,
      url: job.url,
      source: 'remotive',
      type: 'job',
      description: job.description,
      posted_at: job.publication_date,
    }));
  } catch (err) {
    console.log('remotive fetch failed:', err);
    return [];
  }
}