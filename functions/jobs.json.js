// Cloudflare Pages Function: GET /jobs.json
// Serves the jobs list live from Recruit CRM, slimmed to what the site
// needs, cached at the edge for 5 minutes. Takes precedence over the
// static jobs.json committed at the repo root (that file is only used
// for local preview, where Functions don't run); if the Recruit CRM API
// is unreachable, this falls back to serving that static copy.
//
// Webinars are jobs on the "Training and Development" hiring pipeline
// (id 5115) — the pages filter on pipeline_id client-side, see
// homepage.js. Uses the same RECRUITCRM_API_TOKEN env var as
// /api/register.

const API_BASE = "https://api.recruitcrm.io/v1";
const CACHE_SECONDS = 300;
const DESCRIPTION_MAX_CHARS = 400;

function stripHtml(raw) {
  if (!raw) return "";
  let text = raw
    .replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#0?39;|&rsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (text.length > DESCRIPTION_MAX_CHARS) {
    text = text.slice(0, DESCRIPTION_MAX_CHARS).replace(/\s+\S*$/, "") + "…";
  }
  return text;
}

function slim(job) {
  return {
    slug: job.slug,
    name: job.name,
    status_id: job.job_status?.id,
    status: job.job_status?.label,
    pipeline_id: job.hiring_pipeline_id,
    city: job.city || "",
    country: job.country || "",
    min_experience: job.minimum_experience,
    max_experience: job.maximum_experience,
    description: stripHtml(job.job_description_text),
    application_form_url: job.application_form_url || "",
    custom_fields: (job.custom_fields || [])
      .filter((f) => f.value)
      .map((f) => ({ name: f.field_name, value: f.value })),
  };
}

export async function onRequestGet(context) {
  const { request, env, waitUntil } = context;
  const cache = caches.default;
  const cacheKey = new Request(new URL("/jobs.json", request.url).toString());

  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  try {
    if (!env.RECRUITCRM_API_TOKEN) throw new Error("missing token");

    const headers = {
      Authorization: `Bearer ${env.RECRUITCRM_API_TOKEN}`,
      Accept: "application/json",
    };
    const jobs = [];
    let url = `${API_BASE}/jobs`;
    while (url) {
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error(`Recruit CRM ${res.status}`);
      const page = await res.json();
      jobs.push(...(page.data || []).map(slim));
      url = page.next_page_url;
    }

    const response = new Response(JSON.stringify({ jobs }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": `public, max-age=${CACHE_SECONDS}`,
      },
    });
    waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch {
    // API unreachable — serve the committed static jobs.json instead.
    return env.ASSETS.fetch(request);
  }
}
