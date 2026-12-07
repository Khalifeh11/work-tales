// Worktales homepage interactions

// Header shadow on scroll
const header = document.getElementById('siteHeader');
const onScroll = () => {
  if (window.scrollY > 24) header.classList.add('scrolled');
  else header.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
navToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open');
  navToggle.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
});

// Dropdowns - click on mobile, hover/focus on desktop (CSS handles those)
const dropdowns = document.querySelectorAll('.nav-menu .has-dropdown');
const closeMobileMenu = () => {
  navMenu.classList.remove('open');
  navToggle.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  dropdowns.forEach(dd => {
    dd.classList.remove('open');
    dd.querySelector('.nav-link')?.setAttribute('aria-expanded', 'false');
  });
};

dropdowns.forEach(dd => {
  const trigger = dd.querySelector('.nav-link');
  if (!trigger) return;

  trigger.addEventListener('click', (e) => {
    if (!window.matchMedia('(max-width: 980px)').matches) return;
    e.preventDefault();
    const willOpen = !dd.classList.contains('open');
    // collapse siblings so the stack stays clean
    dropdowns.forEach(other => {
      if (other !== dd) {
        other.classList.remove('open');
        other.querySelector('.nav-link')?.setAttribute('aria-expanded', 'false');
      }
    });
    dd.classList.toggle('open', willOpen);
    trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  });

  dd.querySelectorAll('.dropdown-item').forEach(a => {
    a.addEventListener('click', () => {
      if (window.matchMedia('(max-width: 980px)').matches) closeMobileMenu();
    });
  });
});

// Close mobile menu on tap of plain nav links (Insights, About, etc.)
navMenu.querySelectorAll('a.nav-link').forEach(a => {
  a.addEventListener('click', () => {
    if (window.matchMedia('(max-width: 980px)').matches) closeMobileMenu();
  });
});

// Contact form → build a mailto draft (no backend)
const contactForm = document.querySelector('.contact-form:not([data-profile]):not([data-workshop])');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    const name = (formData.get('name') || '').toString().trim();
    const email = (formData.get('email') || '').toString().trim();
    const subjectValue = (formData.get('subject') || '').toString().trim();
    const message = (formData.get('message') || '').toString().trim();
    const subjectSelect = contactForm.querySelector("select[name='subject']");
    const subjectText = subjectSelect?.options?.[subjectSelect.selectedIndex]?.text || subjectValue;
    const mailSubject =
      subjectText && subjectText !== 'Subject'
        ? `Contact: ${subjectText}`
        : 'Contact Form Message';
    const bodyLines = [
      `Name: ${name || '-'}`,
      `Email: ${email || '-'}`,
      `Subject: ${subjectText || subjectValue || '-'}`,
      '',
      'Message:',
      message || '-',
    ];
    const mailtoLink = `mailto:info@worktales.com?subject=${encodeURIComponent(
      mailSubject
    )}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
    window.location.href = mailtoLink;
    contactForm.reset();
  });
}

// Open roles (talent.html) — rendered from /jobs.json
// In production that path is the Cloudflare Pages Function serving Recruit CRM
// live; locally it falls back to the committed jobs.json snapshot. Every open
// job shows here — webinars are linked manually, not driven by CRM jobs, so
// any webinar created as an Open job in the CRM would appear as a role.
const rolesList = document.getElementById('rolesList');
if (rolesList) {
  const JOBS_BOARD_URL = 'https://recruitcrm.io/jobs/Worktales_jobs';

  const esc = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const notice = (message) => `
    <div class="roles-embed-placeholder">
      <p>${message}</p>
      <a class="btn btn-ghost" href="${JOBS_BOARD_URL}" target="_blank" rel="noopener">View the full roles board</a>
    </div>`;

  const experienceLabel = (min, max) => {
    if (!min && !max) return '';
    if (min && max && min !== max) return `${min}&ndash;${max} yrs experience`;
    return `${max || min}+ yrs experience`;
  };

  const cardMeta = (job) => {
    const location = [job.city, job.country].filter(Boolean).join(', ');
    const experience = experienceLabel(job.min_experience, job.max_experience);
    const items = [];
    if (location) items.push(`<li><i class="fas fa-location-dot" aria-hidden="true"></i> ${esc(location)}</li>`);
    if (experience) items.push(`<li><i class="fas fa-briefcase" aria-hidden="true"></i> ${experience}</li>`);
    return items.length ? `<ul class="role-card-meta">${items.join('')}</ul>` : '';
  };

  // With the native profile form on the page, "Apply now" binds the form to
  // the role; otherwise fall back to Recruit CRM's hosted apply page.
  const nativeApply = !!document.querySelector('form[data-profile]');
  const card = (job) => {
    const applyUrl = job.application_form_url || JOBS_BOARD_URL;
    const cta = nativeApply
      ? `<button type="button" class="btn btn-primary role-card-cta" data-apply-slug="${esc(job.slug)}" data-apply-name="${esc(job.name)}">
          Apply now <i class="fas fa-arrow-right" aria-hidden="true"></i>
        </button>`
      : `<a class="btn btn-primary role-card-cta" href="${esc(applyUrl)}" target="_blank" rel="noopener">
          Apply now <i class="fas fa-arrow-right" aria-hidden="true"></i>
        </a>`;
    return `
      <article class="role-card">
        <h3 class="role-card-title">${esc(job.name)}</h3>
        ${cardMeta(job)}
        ${job.description ? `<p class="role-card-desc">${esc(job.description)}</p>` : ''}
        ${cta}
      </article>`;
  };

  fetch('jobs.json', { headers: { Accept: 'application/json' } })
    .then((res) => {
      if (!res.ok) throw new Error(`jobs.json ${res.status}`);
      return res.json();
    })
    .then((data) => {
      const roles = (data.jobs || []).filter((job) => job.status_id === 1);
      rolesList.innerHTML = roles.length
        ? `<div class="roles-grid">${roles.map(card).join('')}</div>`
        : notice('No roles are open right now. Join the network and we&rsquo;ll reach out as soon as one fits.');

      // Hero CTA carries the live count once we know it.
      const rolesCountCta = document.getElementById('rolesCountCta');
      if (rolesCountCta && roles.length) {
        rolesCountCta.textContent = `View ${roles.length} open role${roles.length === 1 ? '' : 's'}`;
      }
    })
    .catch(() => {
      rolesList.innerHTML = notice('We couldn&rsquo;t load the live roles just now.');
    })
    .finally(() => {
      rolesList.setAttribute('aria-busy', 'false');
    });
}



// Talent page → profile submission via /api/profile (Cloudflare Pages Function → Recruit CRM)
const profileForm = document.querySelector('form[data-profile]');
if (profileForm) {
  const statusEl = profileForm.querySelector('.form-status');
  const submitBtn = profileForm.querySelector('button[type="submit"]');
  const fileInput = profileForm.elements.resume;
  const fileField = profileForm.querySelector('.file-field');
  const fileLabel = profileForm.querySelector('.file-field-label');
  const MAX_CV_BYTES = 5 * 1024 * 1024;

  const setStatus = (message, kind) => {
    statusEl.textContent = message;
    statusEl.className = `form-status ${kind}`;
    statusEl.hidden = false;
  };

  // "Apply now" on a role card → bind the form to that job and jump to it
  const roleBox = profileForm.querySelector('.profile-role');
  const roleName = profileForm.querySelector('.profile-role-name');
  const setRole = (slug, name) => {
    profileForm.elements.job_slug.value = slug;
    roleName.textContent = name;
    roleBox.hidden = !slug;
    submitBtn.firstChild.textContent = slug ? 'Submit my application ' : 'Submit my profile ';
  };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-apply-slug]');
    if (!btn) return;
    setRole(btn.dataset.applySlug, btn.dataset.applyName);
    document.getElementById('profile').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => profileForm.elements.first_name.focus({ preventScroll: true }), 500);
  });
  profileForm.querySelector('.profile-role-clear').addEventListener('click', () => setRole('', ''));

  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    fileLabel.textContent = file ? file.name : fileLabel.dataset.default;
    fileField.classList.toggle('has-file', !!file);
  });

  profileForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const { first_name } = profileForm.elements;
    const missing = [...profileForm.querySelectorAll('input[required]:not([type="file"])')].find((el) => !el.value.trim());
    if (missing) {
      missing.focus();
      return setStatus('Please fill in all required fields (marked *).', 'error');
    }
    const file = fileInput.files[0];
    if (!file) return setStatus('Please attach your CV.', 'error');
    if (file.size > MAX_CV_BYTES) return setStatus('Your CV must be under 5 MB.', 'error');

    submitBtn.disabled = true;
    const originalLabel = submitBtn.innerHTML;
    submitBtn.textContent = 'Sending…';
    try {
      const res = await fetch('/api/profile', { method: 'POST', body: new FormData(profileForm) });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) {
        const thanks = profileForm.parentElement.querySelector('.profile-thanks');
        thanks.querySelector('.profile-thanks-name').textContent = first_name.value.trim() + ' —';
        const lede = thanks.querySelector('.profile-thanks-lede');
        if (profileForm.elements.job_slug.value) {
          lede.innerHTML = lede.dataset.role;
          lede.querySelector('strong').textContent = roleName.textContent;
        } else {
          lede.innerHTML = lede.dataset.pool;
        }
        profileForm.hidden = true;
        thanks.hidden = false;
        thanks.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      setStatus(out.error || 'Something went wrong. Please try again, or email us at info@worktales.com.', 'error');
    } catch {
      setStatus('Network error — please check your connection and try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
    }
  });
}

// Workshops page → registration posted straight to the Google Form
// (formResponse). Field names in workshops.html are the form's entry IDs.
// Google sends no CORS headers, so the response is opaque: a request that
// leaves the browser is treated as success.
const workshopForm = document.querySelector('form[data-workshop]');
if (workshopForm) {
  const statusEl = workshopForm.querySelector('.form-status');
  const submitBtn = workshopForm.querySelector('button[type="submit"]');
  const setStatus = (message, kind) => {
    statusEl.textContent = message;
    statusEl.className = `form-status ${kind}`;
    statusEl.hidden = false;
  };

  // "Other" in a dropdown reveals its free-text field
  workshopForm.querySelectorAll('select[data-other]').forEach((select) => {
    const other = document.getElementById(select.dataset.other);
    select.addEventListener('change', () => {
      const on = select.value === '__other_option__';
      other.closest('.form-group').hidden = !on;
      other.required = on;
      if (on) other.focus();
    });
  });

  workshopForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = [...workshopForm.querySelectorAll('[required]')];
    const missing = fields.find((el) => el.type !== 'checkbox' && !el.value.trim());
    if (missing) {
      missing.focus();
      return setStatus('Please fill in all required fields (marked *).', 'error');
    }
    const unticked = fields.find((el) => el.type === 'checkbox' && !el.checked);
    if (unticked) {
      unticked.focus();
      return setStatus('Please accept the cancellation terms and privacy notice to register.', 'error');
    }
    const email = workshopForm.querySelector('input[type="email"]');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.focus();
      return setStatus('Please enter a valid email address.', 'error');
    }

    const showThanks = () => {
      const thanks = workshopForm.parentElement.querySelector('.profile-thanks');
      workshopForm.hidden = true;
      thanks.hidden = false;
      thanks.focus({ preventScroll: true });
      thanks.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    // Honeypot filled → bot: pretend success, send nothing
    if (workshopForm.elements.website.value) return showThanks();

    const body = new URLSearchParams();
    for (const [key, value] of new FormData(workshopForm)) {
      if (!key.startsWith('entry.')) continue;
      // Skip the "Other" text unless its dropdown is set to Other
      if (key.endsWith('.other_option_response') &&
          workshopForm.elements[key.replace('.other_option_response', '')].value !== '__other_option__') continue;
      body.append(key, value.toString().trim());
    }
    // Single-page form ("Next step" is a section header, not a page break).
    // Google returns 400 if pageHistory lists a page that doesn't exist.
    body.append('pageHistory', '0');

    submitBtn.disabled = true;
    const originalLabel = submitBtn.innerHTML;
    submitBtn.textContent = 'Sending…';
    try {
      await fetch(workshopForm.action, { method: 'POST', mode: 'no-cors', body });
      showThanks();
    } catch {
      setStatus('Network error — please check your connection and try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalLabel;
    }
  });
}
