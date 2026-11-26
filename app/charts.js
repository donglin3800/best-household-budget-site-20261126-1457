// Hearth Ledger — hand-built SVG charts. No libraries, no network.
// Every chart is computed from the numbers it is given, so the picture
// always matches the figures beside it.

// Donut: one arc per category, with a centre total and a legend list.
export function donutChart(parts, total, size) {
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, inner = r - 34;
  let angle = -Math.PI / 2;
  let arcs = "";
  for (const p of parts) {
    if (p.value <= 0) continue;
    const frac = p.value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a1), yi0 = cy + inner * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a0), yi1 = cy + inner * Math.sin(a0);
    arcs += '<path d="M ' + x0.toFixed(1) + ' ' + y0.toFixed(1)
      + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1)
      + ' L ' + xi0.toFixed(1) + ' ' + yi0.toFixed(1)
      + ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1)
      + ' Z" fill="' + p.colour + '"><title>' + p.label + ': $' + p.value.toLocaleString("en-US") + '</title></path>';
  }
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Spending by category, total $'
    + total.toLocaleString("en-US") + '">' + arcs
    + '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="donut-total">$'
    + total.toLocaleString("en-US") + '</text>'
    + '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="donut-label">spent in November</text></svg>';
}

// Grouped bars: income (green) against spending (amber) for six months.
export function monthBars(months, width, height) {
  const max = Math.max.apply(null, months.map(function (m) { return m.income; }));
  const padL = 8, padB = 26, padT = 14, plotH = height - padT - padB;
  const slot = (width - padL * 2) / months.length;
  const bw = Math.min(30, (slot - 22) / 2);
  let out = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Income against spending, June to November 2026">';
  months.forEach(function (m, i) {
    const x = padL + i * slot + (slot - bw * 2 - 6) / 2;
    const ih = m.income / max * plotH, sh = m.spent / max * plotH;
    out += '<rect x="' + x.toFixed(1) + '" y="' + (padT + plotH - ih).toFixed(1) + '" width="' + bw + '" height="' + ih.toFixed(1)
      + '" rx="3" fill="#1e4d3b"><title>' + m.label + ' income $' + m.income.toLocaleString("en-US") + '</title></rect>';
    out += '<rect x="' + (x + bw + 6).toFixed(1) + '" y="' + (padT + plotH - sh).toFixed(1) + '" width="' + bw + '" height="' + sh.toFixed(1)
      + '" rx="3" fill="#e8a33d"><title>' + m.label + ' spending $' + m.spent.toLocaleString("en-US") + '</title></rect>';
    out += '<text x="' + (padL + i * slot + slot / 2).toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" class="chart-label">' + m.short + '</text>';
  });
  return out + '</svg>';
}

// Trend: spending bars with a savings line over the same six months.
export function trendChart(months, width, height) {
  const max = Math.max.apply(null, months.map(function (m) { return m.spent; }));
  const padL = 44, padB = 26, padT = 16, plotW = width - padL - 12, plotH = height - padT - padB;
  const slot = plotW / months.length;
  let out = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Monthly spending and savings, June to November 2026">';
  for (let g = 0; g <= 4; g++) {
    const y = padT + plotH - plotH * g / 4;
    out += '<line x1="' + padL + '" y1="' + y + '" x2="' + (width - 12) + '" y2="' + y + '" class="gridline"/>';
    out += '<text x="' + (padL - 6) + '" y="' + (y + 4) + '" text-anchor="end" class="chart-label">$' + Math.round(max * g / 4 / 1000 * 10) / 10 + 'k</text>';
  }
  let line = "";
  months.forEach(function (m, i) {
    const x = padL + i * slot + slot / 2;
    const bh = m.spent / max * plotH;
    out += '<rect x="' + (x - 22).toFixed(1) + '" y="' + (padT + plotH - bh).toFixed(1) + '" width="44" height="' + bh.toFixed(1)
      + '" rx="4" fill="#2f7d5b"><title>' + m.label + ' spent $' + m.spent.toLocaleString("en-US") + '</title></rect>';
    out += '<text x="' + x.toFixed(1) + '" y="' + (height - 8) + '" text-anchor="middle" class="chart-label">' + m.short + '</text>';
    const sy = padT + plotH - m.saved / max * plotH;
    line += (i === 0 ? "M " : " L ") + x.toFixed(1) + " " + sy.toFixed(1);
    out += '<circle cx="' + x.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="5" fill="#d96c47"><title>' + m.label + ' saved $' + m.saved.toLocaleString("en-US") + '</title></circle>';
  });
  out += '<path d="' + line + '" fill="none" stroke="#d96c47" stroke-width="2.5"/>';
  return out + '</svg>';
}

// A thin progress bar. pct over 100 turns the bar coral.
export function progressBar(pct, colour) {
  const capped = Math.min(pct, 100);
  const cls = pct > 100 ? "bar-over" : "";
  return '<div class="bar" role="img" aria-label="' + Math.round(pct) + ' percent"><span class="' + cls + '" style="width:' + capped + '%;background:' + colour + '"></span></div>';
}
