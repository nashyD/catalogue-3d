// SECTIONS — Home tab. Edit titles, names, urls, and (optional) descriptions here.
const SECTIONS = [
  {
    title: "TSD",
    projects: [
      { name: "TSD Ventures",                url: "https://tsd-ventures.com" },
      { name: "TSD Modernization Solutions", url: "https://tsd-modernization.com" },
      { name: "TSD Mobile Detailing",        url: "https://tsd-detailing.com" },
      { name: "Agent Arcade",                url: "https://agent-catalogue.vercel.app" },
      { name: "TSD Dialer",                  url: "https://tsd-dialer.vercel.app" },
      { name: "Boat Detailing",              url: "https://boat-detailing.vercel.app" },
      { name: "Project Proposals",           url: "https://project-proposals-ruddy.vercel.app" },
    ],
  },
  {
    title: "Personal",
    projects: [
      { name: "Stock Forecast", url: "https://stock-forecast-sepia.vercel.app" },
      { name: "Idea Sandbox",   url: "https://idea-sandbox-ee1h45chm-nashyds-projects.vercel.app" },
      { name: "Apartment",      url: "https://apartment-five-xi.vercel.app" },
    ],
  },
  {
    title: "School",
    projects: [
      { name: "Math Helper",            url: "https://math-explainer.vercel.app" },
      { name: "Leadership User Manual", url: "https://leadership-user-manual.vercel.app" },
    ],
  },
];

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

// ── Home tab rendering ─────────────────────────────────────────────
const cardHTML = (p, i) => `
  <a class="card" href="${escape(p.url)}" target="_blank" rel="noopener noreferrer" style="--i:${i}" aria-label="${escape(p.name)}, opens ${escape(host(p.url))} in a new tab">
    <span class="prism" aria-hidden="true">
      <span></span><span></span><span></span><span></span>
    </span>
    <span class="card-body">
      <span class="card-name">${escape(p.name)}</span>
      <span class="card-meta">${escape(p.description || host(p.url))}</span>
    </span>
    <span class="card-arrow" aria-hidden="true">&#8599;</span>
  </a>
`;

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
