// Cloudflare Pages Function: POST /api/profile
// Talent-pool submission: creates (or updates) a candidate in Recruit CRM
// with their CV attached. No job application — this is the general
// "join the network" form on talent.html. Token lives in the Pages
// project's environment variables (RECRUITCRM_API_TOKEN).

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
  const resume = form.get("resume");

  if (!first_name || !last_name || !email) {
    return json({ ok: false, error: "Please fill in your name and email." }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "Please enter a valid email address." }, 400);
  }
  if (linkedin && !/^https?:\/\/([a-z]{2,3}\.)?linkedin\.com\//i.test(linkedin)) {
    return json({ ok: false, error: "Please enter a valid LinkedIn URL." }, 400);
  }
  if (experience && !/^\d{1,2}$/.test(experience)) {
    return json({ ok: false, error: "Years of experience must be a number." }, 400);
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
    if (phone) body.set("contact_number", phone);
    if (linkedin) body.set("linkedin", linkedin);
    if (city) body.set("city", city);
    if (country) body.set("country", country);
    if (position) body.set("position", position);
    if (experience) body.set("total_experience", experience);
    body.set("source", "worktales.com");
    body.set("resume", resume, resume.name);
    return body;
  };

  const createRes = await fetch(`${API_BASE}/candidates`, {
    method: "POST",
    headers,
    body: buildBody(),
  });
  if (createRes.ok) return json({ ok: true });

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
    if (updateRes.ok) return json({ ok: true });
  }

  return json({ ok: false, error: "We couldn't save your profile. Please try again." }, 502);
}
