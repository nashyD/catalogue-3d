// PROJECTS — edit name, url, and (optional) description here.
const PROJECTS = [
  { name: "TSD Ventures",                url: "https://tsd-ventures.com" },
  { name: "TSD Modernization Solutions", url: "https://tsd-modernization.com" },
  { name: "TSD Mobile Detailing",        url: "https://tsd-detailing.com" },
  { name: "Agent Arcade",                url: "https://agent-catalogue.vercel.app" },
  { name: "TSD Dialer",                  url: "https://tsd-dialer.vercel.app" },
  { name: "Math Helper",                 url: "https://math-explainer.vercel.app" },
  { name: "Boat Detailing",              url: "https://boat-detailing.vercel.app" },
  { name: "Stock Forecast",              url: "https://stock-forecast-sepia.vercel.app" },
  { name: "Leadership User Manual",      url: "https://leadership-user-manual.vercel.app" },
  { name: "Idea Sandbox",                url: "https://idea-sandbox-ee1h45chm-nashyds-projects.vercel.app" },
];

const host = (u) => {
  try { return new URL(u).hostname.replace(/^www\./, ""); }
  catch { return u; }
};

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
));

const grid = document.getElementById("grid");
grid.innerHTML = PROJECTS.map((p, i) => `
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
`).join("");

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
