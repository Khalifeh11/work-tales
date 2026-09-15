// Cloudflare Pages Function: POST /api/profile
// Talent-pool submission: creates (or updates) a candidate in Recruit CRM
// with their CV attached. When a job_slug is included (the "Apply now"
// flow on talent.html) the candidate is also applied to that job. Token
// lives in the Pages project's environment variables (RECRUITCRM_API_TOKEN).

const API_BASE = "https://api.recruitcrm.io/v1";
const MAX_CV_BYTES = 5 * 1024 * 1024;
const CV_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const CV_EXT = /\.(pdf|docx?)$/i;

export async function onRequestPost({ request, env }) {
  const json = (body, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });

  if (!env.RECRUITCRM_API_TOKEN) {
    return json({ ok: false, error: "Submissions are not configured." }, 500);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }

  const field = (name) => (form.get(name) || "").toString().trim();

  // Honeypot field: real users never fill it. Pretend success for bots.
  if (field("website")) return json({ ok: true });

  const first_name = field("first_name");
  const last_name = field("last_name");
  const email = field("email");
  const phone = field("phone");
  const linkedin = field("linkedin");
  const city = field("city");
  const country = field("country");
  const position = field("position");
  const experience = field("experience");
  const github = field("github");
  const current_salary = field("current_salary").replace(/[^\d.]/g, "");
  const salary_expectation = field("salary_expectation").replace(/[^\d.]/g, "");
  const notice_period = field("notice_period");
  const languages = field("languages");
  const job_slug = field("job_slug");
  const resume = form.get("resume");

  if (!first_name || !last_name || !email || !phone || !city || !country || !position || !experience) {
    return json({ ok: false, error: "Please fill in all required fields." }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "Please enter a valid email address." }, 400);
  }
  if (linkedin && !/^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\//i.test(linkedin)) {
    return json({ ok: false, error: "Please enter a valid LinkedIn URL." }, 400);
  }
  if (!/^\d{1,2}$/.test(experience)) {
    return json({ ok: false, error: "Years of experience must be a number." }, 400);
  }
  if (github && !/^https?:\/\/(www\.)?github\.com\//i.test(github)) {
    return json({ ok: false, error: "Please enter a valid GitHub URL." }, 400);
  }
  if (notice_period && !/^\d{1,3}$/.test(notice_period)) {
    return json({ ok: false, error: "Notice period must be a number of days." }, 400);
  }
  if (!(resume instanceof File) || !resume.size) {
    return json({ ok: false, error: "Please attach your CV." }, 400);
  }
  if (resume.size > MAX_CV_BYTES) {
    return json({ ok: false, error: "Your CV must be under 5 MB." }, 400);
  }
  if (!CV_TYPES.has(resume.type) && !CV_EXT.test(resume.name)) {
    return json({ ok: false, error: "Please upload your CV as a PDF or Word document." }, 400);
  }
  if (job_slug && !/^[A-Za-z0-9]+$/.test(job_slug)) {
    return json({ ok: false, error: "Invalid role." }, 400);
  }

  // Only apply to slugs that exist in the site's published jobs.json —
  // prevents this endpoint from writing to arbitrary CRM records.
  if (job_slug) {
    try {
      const res = await fetch(new URL("/jobs.json", request.url));
      if (res.ok) {
        const { jobs } = await res.json();
        const job = (jobs || []).find((j) => j.slug === job_slug);
        if (!job || job.status_id !== 1) {
          return json({ ok: false, error: "This role is no longer open for applications." }, 400);
        }
      }
    } catch {
      // jobs.json unavailable — fall through rather than block the application
    }
  }

  const headers = {
    Authorization: `Bearer ${env.RECRUITCRM_API_TOKEN}`,
    Accept: "application/json",
  };

  // Recruit CRM accepts multipart for candidate create/update, which is
  // the only way to attach the resume in the same call.
  const buildBody = () => {
    const body = new FormData();
    body.set("first_name", first_name);
    body.set("last_name", last_name);
    body.set("email", email);
    body.set("contact_number", phone);
    if (linkedin) body.set("linkedin", linkedin);
    body.set("city", city);
    body.set("country", country);
    body.set("position", position);
    body.set("total_experience", experience);
    if (github) body.set("github", github);
    if (current_salary) body.set("current_salary", current_salary);
    if (salary_expectation) body.set("salary_expectation", salary_expectation);
    if (notice_period) body.set("notice_period", notice_period);
    if (languages) body.set("language_skills", languages);
    body.set("source", "worktales.com");
    body.set("resume", resume, resume.name);
    return body;
  };

  let candidateSlug = null;
  const createRes = await fetch(`${API_BASE}/candidates`, {
    method: "POST",
    headers,
    body: buildBody(),
  });
  if (createRes.ok) {
    candidateSlug = (await createRes.json().catch(() => ({}))).slug || null;
  } else {
    // Likely a duplicate email — update the existing candidate instead so a
    // returning candidate can refresh their CV.
    const searchRes = await fetch(
      `${API_BASE}/candidates/search?email=${encodeURIComponent(email)}`,
      { headers }
    );
    const slug = searchRes.ok ? (await searchRes.json())?.data?.[0]?.slug : null;
    if (slug) {
      const updateRes = await fetch(`${API_BASE}/candidates/${slug}`, {
        method: "POST",
        headers,
        body: buildBody(),
      });
      if (updateRes.ok) candidateSlug = slug;
    }
  }

  if (!candidateSlug) {
    return json({ ok: false, error: "We couldn't save your profile. Please try again." }, 502);
  }
  if (!job_slug) return json({ ok: true });

  const applyRes = await fetch(
    `${API_BASE}/candidates/${candidateSlug}/apply?job_slug=${encodeURIComponent(job_slug)}`,
    { method: "POST", headers }
  );
  if (applyRes.ok) return json({ ok: true });

  // Re-applying to the same job is fine from the candidate's point of view.
  const applyErr = await applyRes.text().catch(() => "");
  if (/already/i.test(applyErr)) return json({ ok: true });

  return json({ ok: false, error: "We saved your profile but couldn't attach it to this role. Please try again." }, 502);
}
