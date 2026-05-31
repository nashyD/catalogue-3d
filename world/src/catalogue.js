// ── Catalogue data ──────────────────────────────────────────────────
// Ported verbatim from ../../app.js so the 3D world shows the same 13
// projects (names, live URLs, repos, section grouping, and emblem art).
// Keep this in sync with app.js if the classic catalogue changes.

export const GITHUB_OWNER = "nashyD";
export const repoUrl = (repo) => `https://github.com/${GITHUB_OWNER}/${repo}`;

export const SECTIONS = [
  {
    title: "TSD",
    projects: [
      { name: "TSD Ventures",                url: "https://tsd-ventures.com",                      repo: "tsd-ventures" },
      { name: "TSD Modernization Solutions", url: "https://tsd-modernization.com",                 repo: "tsd-modernization-solutions" },
      { name: "TSD Mobile Detailing",        url: "https://tsd-detailing.com",                     repo: "tsd-mobile-detailing" },
      { name: "Agent Arcade",                url: "https://agent-catalogue.vercel.app",            repo: "agent-catalogue" },
      { name: "TSD Dialer",                  url: "https://tsd-dialer.vercel.app",                 repo: "tsd-dialer" },
      { name: "Boat Detailing",              url: "https://boat-detailing.vercel.app",             repo: "boat-detailing" },
      { name: "Detailing Inventory",         url: "https://detailing-inventory.vercel.app",        repo: "detailing-inventory" },
      { name: "Project Proposals",           url: "https://project-proposals-ruddy.vercel.app",    repo: "project-proposals" },
    ],
  },
  {
    title: "Personal",
    projects: [
      { name: "Stock Forecast", url: "https://stock-forecast-sepia.vercel.app",                    repo: "stock-forecast" },
      { name: "Idea Sandbox",   url: "https://idea-sandbox-ee1h45chm-nashyds-projects.vercel.app", repo: "idea-sandbox" },
      { name: "Apartment",      url: "https://apartment-five-xi.vercel.app",                       repo: "apartment" },
    ],
  },
  {
    title: "School",
    projects: [
      { name: "Math Helper",            url: "https://math-explainer.vercel.app",       repo: "math-explainer" },
      { name: "Leadership User Manual", url: "https://leadership-user-manual.vercel.app", repo: "leadership_user_manual" },
    ],
  },
];

// ── TSD brand palette ───────────────────────────────────────────────
export const PALETTE = {
  navy:        "#13294B",
  navyLight:   "#1d3a66",
  navyDeeper:  "#0c1524",
  steel:       "#2c5f8a",
  carolina:    "#4B9CD3",
  carolinaLt:  "#7BB8E0",
  carolinaPl:  "#a8d1ed",
  cream:       "#e8e0d4",
  gold:        "#c9b896",
};

// Per-project SVG marks (ported from app.js ICON_MARKS). Rendered onto
// canvas textures for each monument's floating emblem. 32x32 viewBox.
export const ICON_MARKS = {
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

// Flat list with section + global index, convenient for monument layout.
export const PROJECTS = SECTIONS.flatMap((s, si) =>
  s.projects.map((p, pi) => ({
    ...p,
    section: s.title,
    sectionIndex: si,
    indexInSection: pi,
    repoHref: p.repo ? repoUrl(p.repo) : null,
  }))
);
