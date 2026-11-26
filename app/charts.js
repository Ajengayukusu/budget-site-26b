// Small SVG charts, drawn from the figures the pages pass in. No
// library: a donut is an arc per slice, bars are plain rectangles.

export function donut(slices, size, thickness) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const radius = size / 2;
  const inner = radius - thickness;
  const cx = radius;
  const cy = radius;
  let angle = -Math.PI / 2;
  let paths = "";
  for (const slice of slices) {
    if (slice.value <= 0) continue;
    const sweep = (slice.value / total) * Math.PI * 2;
    const large = sweep > Math.PI ? 1 : 0;
    const x1 = cx + radius * Math.cos(angle);
    const y1 = cy + radius * Math.sin(angle);
    const x2 = cx + radius * Math.cos(angle + sweep);
    const y2 = cy + radius * Math.sin(angle + sweep);
    const xi1 = cx + inner * Math.cos(angle);
    const yi1 = cy + inner * Math.sin(angle);
    const xi2 = cx + inner * Math.cos(angle + sweep);
    const yi2 = cy + inner * Math.sin(angle + sweep);
    paths += `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${xi2.toFixed(1)} ${yi2.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi1.toFixed(1)} ${yi1.toFixed(1)} Z" fill="${slice.color}"><title>${slice.label}</title></path>`;
    angle += sweep;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">${paths}</svg>`;
}

export function monthBars(months, values, currentKey, formatValue) {
  const max = Math.max(...values, 1);
  const cols = months.map((m, i) => {
    const height = Math.max(4, Math.round((values[i] / max) * 120));
    return `<div class="chart-col${m.key === currentKey ? " now" : ""}">
      <span class="val">${formatValue(values[i])}</span>
      <div class="col" style="height:${height}px"></div>
      <span class="lbl">${m.label}</span>
    </div>`;
  });
  return `<div class="chart-bars">${cols.join("")}</div>`;
}
