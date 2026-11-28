// NestEgg charts: small hand-rolled SVG charts with no library.
// donutChart draws a spending donut; barList draws the ranked
// horizontal bars used on the dashboard and insights pages.

import { money } from './format.js';

export function donutChart(parts, total) {
  const size = 190;
  const r = 78;
  const cx = size / 2;
  const cy = size / 2;
  let angle = -Math.PI / 2;
  const slices = [];
  for (const p of parts) {
    if (p.amount <= 0 || total <= 0) continue;
    const sweep = (p.amount / total) * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + sweep);
    const y2 = cy + r * Math.sin(angle + sweep);
    const large = sweep > Math.PI ? 1 : 0;
    slices.push(
      `<path d="M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z" fill="${p.color}"/>`,
    );
    angle += sweep;
  }
  const hole = `<circle cx="${cx}" cy="${cy}" r="46" fill="#fffdf7"/>`;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category chart">
    ${slices.join('')}
    ${hole}
    <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="15" font-weight="700" fill="#5d6b60">Spent</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="19" font-weight="800" fill="#1e2b23">${money(total)}</text>
  </svg>`;
}

export function barList(parts, total) {
  const max = Math.max(1, ...parts.map((p) => p.amount));
  return parts
    .map(
      (p) => `<div class="bar-row">
        <span><span class="dot" style="background:${p.color}"></span>${p.name}</span>
        <span class="bar-track"><span style="width:${Math.round((p.amount / max) * 100)}%;background:${p.color}"></span></span>
        <span class="amt">${money(p.amount)}</span>
      </div>`,
    )
    .join('');
}

export function weekBars(weeks) {
  // weeks: [{label, amount}] — a tiny column chart for weekly spending.
  const max = Math.max(1, ...weeks.map((w) => w.amount));
  const bars = weeks
    .map(
      (w) => `<div style="flex:1;text-align:center">
        <div style="height:${Math.max(6, Math.round((w.amount / max) * 110))}px;background:#2e7d4f;border-radius:6px 6px 0 0"></div>
        <div style="font-size:13px;color:#5d6b60;margin-top:6px">${w.label}</div>
        <div style="font-size:13px;font-weight:700">${money(w.amount)}</div>
      </div>`,
    )
    .join('');
  return `<div style="display:flex;gap:12px;align-items:flex-end;padding-top:8px">${bars}</div>`;
}
