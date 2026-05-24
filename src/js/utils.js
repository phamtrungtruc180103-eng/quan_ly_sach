export function $(selector, root = document) {
  return root.querySelector(selector);
}

export function $all(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

export function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function formatVND(amount) {
  const n = Number(amount) || 0;
  return n.toLocaleString("vi-VN") + " ₫";
}

export function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

export function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

export function setHTML(el, html) {
  if (!el) return;
  el.innerHTML = html;
}

export function toISODateTime(date = new Date()) {
  // Using ISO for consistent sorting/parsing.
  return date.toISOString();
}

export function coverFallbackDataUri(title = "", author = "") {
  const safeTitle = escapeHTML(String(title || "")).slice(0, 26);
  const safeAuthor = escapeHTML(String(author || "")).slice(0, 22);

  // Lightweight SVG fallback so <img> still renders even if original data-uri fails.
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#7c3aed"/>
        <stop offset="1" stop-color="#22c55e"/>
      </linearGradient>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="12" stdDeviation="18" flood-color="#000000" flood-opacity="0.35"/>
      </filter>
    </defs>
    <rect width="600" height="900" fill="url(#g)"/>
    <rect x="40" y="60" width="520" height="780" rx="42" fill="#ffffff" fill-opacity="0.12" stroke="#ffffff" stroke-opacity="0.18" filter="url(#shadow)"/>
    <text x="70" y="170" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial" font-size="34" font-weight="900" fill="#ffffff" fill-opacity="0.98">${safeTitle}</text>
    <text x="70" y="220" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial" font-size="22" font-weight="800" fill="#ffffff" fill-opacity="0.92">${safeAuthor}</text>
  </svg>`.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

