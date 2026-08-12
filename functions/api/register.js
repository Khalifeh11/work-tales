// Cloudflare Pages Function: POST /api/register
// Creates a candidate in Recruit CRM and applies them to a job (webinar
// registration or role application). The API token lives in the Pages
// project's environment variables (RECRUITCRM_API_TOKEN) and never
// reaches the browser.

const API_BASE = "https://api.recruitcrm.io/v1";

export async function onRequestPost({ request, env }) {
  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });

  if (!env.RECRUITCRM_API_TOKEN) {
    return json({ ok: false, error: "Registration is not configured." }, 500);
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }

  // Honeypot field: real users never fill it. Pretend success for bots.
  if (data.website) return json({ ok: true });

  const first_name = (data.first_name || "").trim();
  const last_name = (data.last_name || "").trim();
  const email = (data.email || "").trim();
  const phone = (data.phone || "").trim();
  const country = (data.country || "").trim();
  const job_slug = (data.job_slug || "").trim();

  if (!first_name || !last_name || !email || !job_slug) {
    return json({ ok: false, error: "Please fill in all required fields." }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "Please enter a valid email address." }, 400);
  }
  if (!/^[A-Za-z0-9]+$/.test(job_slug)) {
    return json({ ok: false, error: "Invalid session." }, 400);
  }

  // Only accept slugs that exist in the site's published jobs.json —
  // prevents this endpoint from writing to arbitrary CRM records.
  try {
    const res = await fetch(new URL("/jobs.json", request.url));
    if (res.ok) {
      const { jobs } = await res.json();
      const job = (jobs || []).find((j) => j.slug === job_slug);
      if (!job || job.status_id !== 1) {
        return json({ ok: false, error: "This session is no longer open for registration." }, 400);
      }
    }
  } catch {
    // jobs.json unavailable — fall through rather than block registration
  }

  const headers = {
    Authorization: `Bearer ${env.RECRUITCRM_API_TOKEN}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const candidateRes = await fetch(`${API_BASE}/candidates`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      first_name,
      last_name,
      email,
      ...(phone && { contact_number: phone }),
      ...(country && { country }),
      source: "worktales.com",
    }),
  });

  let candidateSlug = null;
  if (candidateRes.ok) {
    candidateSlug = (await candidateRes.json()).slug;
  } else {
    // Likely a duplicate email — reuse the existing candidate record.
    const searchRes = await fetch(
      `${API_BASE}/candidates/search?email=${encodeURIComponent(email)}`,
      { headers }
    );
    if (searchRes.ok) {
      const found = await searchRes.json();
      candidateSlug = found?.data?.[0]?.slug || null;
    }
  }

  if (!candidateSlug) {
    return json({ ok: false, error: "We couldn't process your registration. Please try again." }, 502);
  }
  const applyRes = await fetch(
    `${API_BASE}/candidates/${candidateSlug}/apply?job_slug=${encodeURIComponent(job_slug)}`,
    { method: "POST", headers }
  );

  if (!applyRes.ok) {
    return json({ ok: false, error: "We couldn't complete your registration. Please try again." }, 502);
  }

  return json({ ok: true });
}
