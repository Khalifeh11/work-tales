#!/usr/bin/env python3
"""Fetch jobs from Recruit CRM and write jobs.json at the repo root.

Local dev helper only:  RECRUITCRM_API_TOKEN=... python3 scripts/fetch_jobs.py
In production, functions/jobs.json.js serves /jobs.json live from the
Recruit CRM API (Cloudflare Pages Functions shadow static files); the
committed jobs.json is the local-preview stand-in and the fallback the
function serves if the API is unreachable. Keep the slim() shape here in
sync with functions/jobs.json.js.

Webinars are jobs whose hiring pipeline is "Training and Development"
(pipeline id 5115); real roles are everything else. The site filters on
the pipeline_id in jobs.json, so if the client ever recreates that
pipeline in Recruit CRM the id below must be updated to match.
"""

import html
import json
import os
import re
import sys
import urllib.request

API_BASE = "https://api.recruitcrm.io/v1"
OUT_PATH = os.path.join(os.path.dirname(__file__), "..", "jobs.json")
DESCRIPTION_MAX_CHARS = 400


def fetch_page(url, token):
    req = urllib.request.Request(url, headers={
        "Authorization": f"Bearer {token}",
        "Accept": "application/json",
    })
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.load(resp)


def strip_html(raw):
    if not raw:
        return ""
    text = re.sub(r"<br\s*/?>|</p>|</div>", "\n", raw, flags=re.I)
    text = re.sub(r"<[^>]+>", "", text)
    text = html.unescape(text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    if len(text) > DESCRIPTION_MAX_CHARS:
        text = text[:DESCRIPTION_MAX_CHARS].rsplit(" ", 1)[0] + "…"
    return text


def slim(job):
    return {
        "slug": job.get("slug"),
        "name": job.get("name"),
        "status_id": (job.get("job_status") or {}).get("id"),
        "status": (job.get("job_status") or {}).get("label"),
        "pipeline_id": job.get("hiring_pipeline_id"),
        "city": job.get("city") or "",
        "country": job.get("country") or "",
        "min_experience": job.get("minimum_experience"),
        "max_experience": job.get("maximum_experience"),
        "description": strip_html(job.get("job_description_text")),
        "application_form_url": job.get("application_form_url") or "",
        "custom_fields": [
            {"name": f.get("field_name"), "value": f.get("value")}
            for f in (job.get("custom_fields") or [])
            if f.get("value")
        ],
    }


def main():
    token = os.environ.get("RECRUITCRM_API_TOKEN")
    if not token:
        sys.exit("RECRUITCRM_API_TOKEN env var is required")

    jobs, url = [], f"{API_BASE}/jobs"
    while url:
        page = fetch_page(url, token)
        jobs.extend(slim(j) for j in page.get("data", []))
        url = page.get("next_page_url")

    out = {"jobs": jobs}
    with open(OUT_PATH, "w") as f:
        json.dump(out, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(f"Wrote {len(jobs)} jobs to jobs.json")


if __name__ == "__main__":
    main()
