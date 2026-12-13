window.MahaCharts = (() => {
  const instances = new Map();
  const colors = () => {
    const style = getComputedStyle(document.documentElement);
    const color = name => style.getPropertyValue(name).trim();
    const fade = (name, percent) => `color-mix(in srgb, ${color(name)} ${percent}%, transparent)`;
    return { text: color('--color-base-content'), grid: fade('--color-base-content', 14), primary: color('--color-primary'), primaryFill: fade('--color-primary', 14), info: color('--color-info'), infoFill: fade('--color-info', 14), accent: color('--color-accent'), accentFill: fade('--color-accent', 14) };
  };
  function create(id, type, labels, datasets, unit, options = {}) {
    const canvas = document.getElementById(id);
    if (!canvas || !window.Chart) return;
    instances.get(id)?.destroy();
    const palette = colors();
    instances.set(id, new Chart(canvas, { type, data: { labels, datasets }, options: {
      responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
      plugins: { legend: { display: options.legend !== false, labels: { color: palette.text, usePointStyle: true } }, tooltip: { callbacks: { label: context => `${context.dataset.label}: ${Number(context.raw).toLocaleString('en-IN', { maximumFractionDigits: 2 })} ${unit}` } } },
      scales: { x: { grid: { display: false }, ticks: { color: palette.text, maxRotation: 0, autoSkip: true }, title: { display: options.mini !== true, text: 'Year / season', color: palette.text } }, y: { beginAtZero: options.beginAtZero !== false, title: { display: options.mini !== true, text: unit, color: palette.text }, grid: { color: palette.grid }, ticks: { color: palette.text } } },
      ...options.chart
    }}));
  }
  return { colors, create };
})();
