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
const contactForm = document.querySelector('.contact-form');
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
// live; locally it falls back to the committed jobs.json snapshot. Webinars
// live on the "Training and Development" pipeline and are excluded here.
const rolesList = document.getElementById('rolesList');
if (rolesList) {
  const WEBINAR_PIPELINE_ID = 5115;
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

  const card = (job) => {
    const applyUrl = job.application_form_url || JOBS_BOARD_URL;
    return `
      <article class="role-card">
        <h3 class="role-card-title">${esc(job.name)}</h3>
        ${cardMeta(job)}
        ${job.description ? `<p class="role-card-desc">${esc(job.description)}</p>` : ''}
        <a class="btn btn-primary role-card-cta" href="${esc(applyUrl)}" target="_blank" rel="noopener">
          Apply now <i class="fas fa-arrow-right" aria-hidden="true"></i>
        </a>
      </article>`;
  };

  fetch('jobs.json', { headers: { Accept: 'application/json' } })
    .then((res) => {
      if (!res.ok) throw new Error(`jobs.json ${res.status}`);
      return res.json();
    })
    .then((data) => {
      const roles = (data.jobs || []).filter(
        (job) => job.pipeline_id !== WEBINAR_PIPELINE_ID && job.status_id === 1
      );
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


