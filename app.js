// SECTIONS — Home tab. Edit titles, names, urls, and (optional) descriptions here.
// `repo` is the GitHub repo name under github.com/nashyD/<repo>; omit if there is no repo.
const SECTIONS = [
  {
    title: "TSD",
    projects: [
      { name: "TSD Ventures",                url: "https://tsd-ventures.com",                          repo: "tsd-ventures" },
      { name: "TSD Modernization Solutions", url: "https://tsd-modernization.com",                     repo: "tsd-modernization-solutions" },
      { name: "TSD Mobile Detailing",        url: "https://tsd-detailing.com",                         repo: "tsd-mobile-detailing" },
      { name: "Agent Arcade",                url: "https://agent-catalogue.vercel.app",                repo: "agent-catalogue" },
      { name: "TSD Dialer",                  url: "https://tsd-dialer.vercel.app",                     repo: "tsd-dialer" },
      { name: "Boat Detailing",              url: "https://boat-detailing.vercel.app",                 repo: "boat-detailing" },
      { name: "Detailing Inventory",         url: "https://detailing-inventory.vercel.app",            repo: "detailing-inventory" },
      { name: "Project Proposals",           url: "https://project-proposals-ruddy.vercel.app",        repo: "project-proposals" },
    ],
  },
  {
    title: "Personal",
    projects: [
      { name: "Stock Forecast", url: "https://stock-forecast-sepia.vercel.app",                        repo: "stock-forecast" },
      { name: "Idea Sandbox",   url: "https://idea-sandbox-ee1h45chm-nashyds-projects.vercel.app",     repo: "idea-sandbox" },
      { name: "Apartment",      url: "https://apartment-five-xi.vercel.app",                           repo: "apartment" },
    ],
  },
  {
    title: "School",
    projects: [
      { name: "Math Helper",            url: "https://math-explainer.vercel.app",                     repo: "math-explainer" },
      { name: "Leadership User Manual", url: "https://leadership-user-manual.vercel.app",             repo: "leadership_user_manual" },
    ],
  },
];

const GITHUB_OWNER = "nashyD";
const repoUrl = (repo) => `https://github.com/${GITHUB_OWNER}/${repo}`;

const VERCEL_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L22 20H2L12 2Z" fill="currentColor"/></svg>`;
const GITHUB_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`;

// STACKS — Stack tab. Service sign-in links grouped by project.
// `icon` is optional; if omitted, the favicon for the URL's host is used.
const ICON_COLOR = "7BB8E0";
const si = (slug) => `https://cdn.simpleicons.org/${slug}/${ICON_COLOR}`;

const STACKS = [
  {
    project: "TSD Modernization Solutions",
    services: [
      { name: "Supabase",   url: "https://supabase.com/dashboard",                                  icon: si("supabase") },
      { name: "Vapi",       url: "https://dashboard.vapi.ai" },
      { name: "Deepgram",   url: "https://console.deepgram.com",                                    icon: si("deepgram") },
      { name: "ElevenLabs", url: "https://elevenlabs.io/app/home",                                  icon: si("elevenlabs") },
      { name: "Calendly",   url: "https://calendly.com/event_types",                                icon: si("calendly") },
      { name: "Vercel",     url: "https://vercel.com/nashyds-projects/tsd-modernization-solutions", icon: si("vercel") },
      { name: "GitHub",     url: "https://github.com/nashyD/tsd-modernization-solutions",           icon: si("github") },
      { name: "Resend",     url: "https://resend.com/overview",                                     icon: si("resend") },
      { name: "elu.dev",    url: "https://elu.dev/" },
      { name: "Quo",        url: "https://quo.com" },
    ],
  },
  {
    project: "TSD Mobile Detailing",
    services: [
      { name: "Calendly", url: "https://calendly.com/event_types",                          icon: si("calendly") },
      { name: "Vercel",   url: "https://vercel.com/nashyds-projects/tsd-mobile-detailing",  icon: si("vercel") },
      { name: "GitHub",   url: "https://github.com/nashyD/tsd-mobile-detailing",            icon: si("github") },
      { name: "Quo",      url: "https://quo.com" },
    ],
  },
  {
    project: "TSD Dialer",
    services: [
      { name: "Telnyx", url: "https://portal.telnyx.com/#/login" },
      { name: "Vercel", url: "https://vercel.com/nashyds-projects/tsd-dialer", icon: si("vercel") },
      { name: "GitHub", url: "https://github.com/nashyD/tsd-dialer",           icon: si("github") },
    ],
  },
  {
    project: "TSD Ventures",
    services: [
      { name: "Vercel", url: "https://vercel.com/nashyds-projects/tsd-ventures", icon: si("vercel") },
      { name: "GitHub", url: "https://github.com/nashyD/tsd-ventures",           icon: si("github") },
      { name: "Quo",    url: "https://quo.com" },
    ],
  },
];

const host = (u) => {
  try { return new URL(u).hostname.replace(/^www\./, ""); }
  catch { return u; }
};

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
));

const pad2 = (n) => String(n).padStart(2, "0");

const faviconFor = (u) => `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host(u))}&sz=128`;
const iconFor = (svc) => svc.icon || faviconFor(svc.url);

// Per-project SVG marks. Keyed by exact project name in SECTIONS.
// Palette: #a8d1ed (lightest), #7BB8E0 (light), #2c5f8a (steel), #13294B (navy).
const ICON_MARKS = {
  "TSD Ventures": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><g transform="translate(5 6) skewX(-12)"><rect width="5.5" height="20" rx="0.5" fill="#a8d1ed"/><rect x="5.5" width="5.5" height="20" rx="0.5" fill="#7BB8E0"/><rect x="11" width="5.5" height="20" rx="0.5" fill="#2c5f8a"/><rect x="16.5" width="5.5" height="20" rx="0.5" fill="#13294B"/></g></svg>`,

  "TSD Modernization Solutions": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="20" width="6" height="8" rx="1" fill="#2c5f8a"/><rect x="13" y="14" width="6" height="14" rx="1" fill="#7BB8E0"/><rect x="21" y="6" width="6" height="22" rx="1" fill="#a8d1ed"/></svg>`,

  "TSD Mobile Detailing": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M11 9 L13 6 L19 6 L21 9 Z" fill="#a8d1ed"/><path d="M3 20 L5 14 L9 11 L23 11 L27 14 L29 20 L29 23 L3 23 Z" fill="#7BB8E0"/><circle cx="9" cy="23" r="2.6" fill="#13294B"/><circle cx="23" cy="23" r="2.6" fill="#13294B"/><circle cx="9" cy="23" r="0.9" fill="#7BB8E0"/><circle cx="23" cy="23" r="0.9" fill="#7BB8E0"/><circle cx="25" cy="16" r="1.3" fill="#a8d1ed"/></svg>`,

  "Agent Arcade": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="2.2" fill="#a8d1ed"/><circle cx="16" cy="8" r="2.2" fill="#7BB8E0"/><circle cx="24" cy="8" r="2.2" fill="#a8d1ed"/><circle cx="8" cy="16" r="2.2" fill="#7BB8E0"/><circle cx="16" cy="16" r="3.2" fill="#a8d1ed"/><circle cx="24" cy="16" r="2.2" fill="#7BB8E0"/><circle cx="8" cy="24" r="2.2" fill="#a8d1ed"/><circle cx="16" cy="24" r="2.2" fill="#7BB8E0"/><circle cx="24" cy="24" r="2.2" fill="#a8d1ed"/></svg>`,

  "TSD Dialer": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M9 4 L14 4 Q15 4 15.5 5 L18 10 Q18.5 11 17.5 12 L14 14 Q15.5 18 18 20.5 L21 18 Q22 17 23 17.5 L28 20 Q29 20.5 29 22 L29 25 Q29 28 25 28 Q12 28 4 16 Q4 4 7 4 Z" fill="#7BB8E0"/><path d="M22 6 L26 6 L26 10 M26 6 L21 11" stroke="#a8d1ed" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  "Boat Detailing": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect x="15" y="4" width="1.4" height="16" fill="#2c5f8a"/><path d="M16.4 5 L25 17 L16.4 17 Z" fill="#7BB8E0"/><path d="M15 8 L7 17 L15 17 Z" fill="#a8d1ed"/><path d="M3 20 L29 20 L26 25 L6 25 Z" fill="#2c5f8a"/><path d="M2 28 Q7 25 12 28 T22 28 T32 28" stroke="#7BB8E0" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,

  "Project Proposals": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M8 4 L20 4 L26 10 L26 28 L8 28 Z" fill="#7BB8E0"/><path d="M20 4 L20 10 L26 10 Z" fill="#a8d1ed"/><rect x="11" y="14" width="11" height="1.6" rx="0.8" fill="#13294B"/><rect x="11" y="18" width="11" height="1.6" rx="0.8" fill="#13294B"/><rect x="11" y="22" width="7" height="1.6" rx="0.8" fill="#13294B"/></svg>`,

  "Detailing Inventory": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="20" width="22" height="8" rx="1" fill="#2c5f8a"/><rect x="8" y="12" width="16" height="8" rx="1" fill="#7BB8E0"/><rect x="11" y="4" width="10" height="8" rx="1" fill="#a8d1ed"/><line x1="16" y1="4" x2="16" y2="12" stroke="#13294B" stroke-width="0.9"/><line x1="16" y1="12" x2="16" y2="20" stroke="#13294B" stroke-width="0.9"/><line x1="16" y1="20" x2="16" y2="28" stroke="#a8d1ed" stroke-width="0.9"/></svg>`,

  "Stock Forecast": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><polyline points="4,25 10,19 16,21 22,11 28,5" fill="none" stroke="#7BB8E0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="19" r="1.7" fill="#a8d1ed"/><circle cx="16" cy="21" r="1.7" fill="#a8d1ed"/><circle cx="22" cy="11" r="1.7" fill="#a8d1ed"/><circle cx="28" cy="5" r="1.7" fill="#a8d1ed"/></svg>`,

  "Idea Sandbox": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M16 4 C20.4 4 24 7.6 24 12 C24 14.6 22.6 16.6 21 18.2 L21 22 L11 22 L11 18.2 C9.4 16.6 8 14.6 8 12 C8 7.6 11.6 4 16 4 Z" fill="#7BB8E0"/><rect x="12" y="23" width="8" height="2" rx="0.6" fill="#a8d1ed"/><rect x="13" y="26" width="6" height="2" rx="1" fill="#a8d1ed"/><path d="M14 11 L16 14 L18 11" stroke="#13294B" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  "Apartment": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M16 4 L3 11 L3 14 L16 7 L29 14 L29 11 Z" fill="#a8d1ed"/><path d="M3 14 L3 27 L16 27 L16 11 Z" fill="#7BB8E0"/><path d="M16 11 L16 27 L29 27 L29 14 Z" fill="#2c5f8a"/><rect x="6" y="17" width="3" height="3.5" fill="#13294B"/><rect x="11" y="17" width="3" height="3.5" fill="#13294B"/><rect x="6" y="22" width="3" height="3.5" fill="#13294B"/><rect x="11" y="22" width="3" height="3.5" fill="#13294B"/><rect x="19" y="17" width="3" height="3.5" fill="#a8d1ed"/><rect x="24" y="17" width="3" height="3.5" fill="#a8d1ed"/><rect x="19" y="22" width="3" height="3.5" fill="#a8d1ed"/><rect x="24" y="22" width="3" height="3.5" fill="#a8d1ed"/></svg>`,

  "Math Helper": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M22 6 Q19 6 19 9 L19 22 Q19 26 15 26 Q11 26 11 22" stroke="#7BB8E0" stroke-width="3.2" fill="none" stroke-linecap="round"/><line x1="6" y1="16" x2="26" y2="16" stroke="#a8d1ed" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="2 2.5"/></svg>`,

  "Leadership User Manual": `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M4 7 Q9 5 15 7 L15 26 Q9 24 4 26 Z" fill="#7BB8E0"/><path d="M28 7 Q23 5 17 7 L17 26 Q23 24 28 26 Z" fill="#2c5f8a"/><path d="M15 7 L17 7 L17 26 L15 26 Z" fill="#13294B"/><path d="M7 12 Q10 11 13 12 M7 15 Q10 14 13 15 M7 18 Q10 17 13 18" stroke="#a8d1ed" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M19 12 Q22 11 25 12 M19 15 Q22 14 25 15 M19 18 Q22 17 25 18" stroke="#a8d1ed" stroke-width="1" fill="none" stroke-linecap="round"/></svg>`,
};

// ── Home tab rendering ─────────────────────────────────────────────
const markHTML = (name) => ICON_MARKS[name]
  ? `<span class="icon-mark" aria-hidden="true">${ICON_MARKS[name]}</span>`
  : `<span class="prism" aria-hidden="true"><span></span><span></span><span></span><span></span></span>`;

const cardHTML = (p, i) => {
  const github = p.repo ? repoUrl(p.repo) : null;
  return `
  <article class="card project-card" style="--i:${i}">
    ${markHTML(p.name)}
    <span class="card-body">
      <span class="card-name">${escape(p.name)}</span>
      <span class="card-meta">${escape(p.description || host(p.url))}</span>
    </span>
    <span class="card-actions">
      <a class="card-action" href="${escape(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(p.name)} deployment, opens ${escape(host(p.url))} in a new tab" title="Deployment">${VERCEL_ICON}</a>
      ${github ? `<a class="card-action" href="${escape(github)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(p.name)} GitHub repo, opens in a new tab" title="GitHub">${GITHUB_ICON}</a>` : ""}
    </span>
  </article>
`;
};

let cardIndex = 0;
const sectionHTML = (s) => {
  const cards = s.projects.map((p) => cardHTML(p, cardIndex++)).join("");
  return `
    <section class="section" aria-labelledby="sec-${escape(s.title.toLowerCase())}">
      <header class="section-head">
        <h2 class="section-eyebrow" id="sec-${escape(s.title.toLowerCase())}">${escape(s.title)}</h2>
        <span class="section-line" aria-hidden="true"></span>
        <span class="section-count" aria-label="${s.projects.length} ${s.projects.length === 1 ? "project" : "projects"}">${pad2(s.projects.length)}</span>
      </header>
      <div class="grid">${cards}</div>
    </section>
  `;
};

// ── Stack tab rendering ────────────────────────────────────────────
const serviceCardHTML = (svc, i) => `
  <a class="card service-card" href="${escape(svc.url)}" target="_blank" rel="noopener noreferrer" style="--i:${i}" aria-label="${escape(svc.name)} sign in, opens ${escape(host(svc.url))} in a new tab">
    <span class="service-icon" aria-hidden="true">
      <img src="${escape(iconFor(svc))}" alt="" loading="lazy" referrerpolicy="no-referrer" />
    </span>
    <span class="card-body">
      <span class="card-name">${escape(svc.name)}</span>
      <span class="card-meta">${escape(host(svc.url))}</span>
    </span>
    <span class="card-arrow" aria-hidden="true">&#8599;</span>
  </a>
`;

let stackIndex = 0;
const stackProjectHTML = (sp, idx) => {
  const cards = sp.services.map((svc) => serviceCardHTML(svc, stackIndex++)).join("");
  const id = `stk-${idx}`;
  return `
    <section class="stack-project" aria-labelledby="${id}">
      <h2 class="stack-title" id="${id}">${escape(sp.project)}</h2>
      <div class="diamond-divider small" aria-hidden="true">
        <span class="line"></span>
        <span class="diamond">&#9670;</span>
        <span class="line"></span>
      </div>
      <div class="grid">${cards}</div>
    </section>
  `;
};

document.getElementById("catalogue").innerHTML = SECTIONS.map(sectionHTML).join("");
document.getElementById("stack").innerHTML = STACKS.map(stackProjectHTML).join("");

// Favicon fallback if Simple Icons returns 404 for an icon slug.
document.querySelectorAll(".service-icon img").forEach((img) => {
  img.addEventListener("error", () => {
    const link = img.closest("a");
    if (!link) return;
    const fb = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host(link.href))}&sz=128`;
    if (img.src !== fb) img.src = fb;
  }, { once: true });
});

// ── Tabs ───────────────────────────────────────────────────────────
const tabs = document.querySelectorAll(".tab");
const panels = {
  home: document.querySelector('[data-panel="home"]'),
  stack: document.querySelector('[data-panel="stack"]'),
};

const setTab = (name, { updateHash = true } = {}) => {
  if (!panels[name]) name = "home";
  tabs.forEach((t) => {
    const active = t.dataset.tab === name;
    t.classList.toggle("is-active", active);
    t.setAttribute("aria-selected", String(active));
    t.tabIndex = active ? 0 : -1;
  });
  Object.entries(panels).forEach(([key, el]) => { el.hidden = key !== name; });
  if (updateHash) {
    const next = name === "home" ? location.pathname + location.search : `#${name}`;
    if (location.hash !== (name === "home" ? "" : `#${name}`)) {
      history.replaceState(null, "", next);
    }
  }
};

tabs.forEach((t) => {
  t.addEventListener("click", () => setTab(t.dataset.tab));
  t.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const arr = Array.from(tabs);
    const i = arr.indexOf(t);
    const next = arr[(i + (e.key === "ArrowRight" ? 1 : -1) + arr.length) % arr.length];
    next.focus();
    setTab(next.dataset.tab);
  });
});

window.addEventListener("hashchange", () => {
  setTab(location.hash === "#stack" ? "stack" : "home", { updateHash: false });
});

setTab(location.hash === "#stack" ? "stack" : "home", { updateHash: false });

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
