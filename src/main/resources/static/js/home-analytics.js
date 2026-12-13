(() => {
  const charts = window.MahaCharts;
  if (!charts) return;
  const safe = value => String(value ?? '—').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const recent = rows => (rows || []).slice(-6);
  const show = (key, labels, values, unit, baseline, description) => {
    const card = document.querySelector(`[data-glance-card="${key}"]`);
    if (!card || !labels.length) return;
    card.querySelector('[data-glance-meta]').textContent = description;
    const table = card.querySelector('[data-mini-table]');
    table.innerHTML = `<table class="table table-xs"><thead><tr><th>Year / season</th><th>Value (${safe(unit)})</th></tr></thead><tbody>${labels.map((label, i) => `<tr><td>${safe(label)}</td><td>${Number(values[i]).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td></tr>`).join('')}</tbody></table>`;
    card.hidden = false;
    charts.create(`home-${key}-chart`, 'bar', labels, [
      { label: unit, data: values, backgroundColor: charts.colors().primary, borderRadius: 0 },
      { type: 'line', label: 'Baseline', data: labels.map(() => baseline), borderColor: charts.colors().accent, borderDash: [4, 3], pointRadius: 0 }
    ], unit, { mini: true, beginAtZero: true, chart: { plugins: { legend: { display: false } } } });
  };
  const load = async () => {
    const [historicalResult, ensoResult] = await Promise.allSettled([
      fetch('/api/analytics/historical', { headers: { Accept: 'application/json' } }).then(r => { if (!r.ok) throw new Error(); return r.json(); }),
      fetch('/api/enso', { headers: { Accept: 'application/json' } }).then(r => { if (!r.ok) throw new Error(); return r.json(); })
    ]);
    const data = historicalResult.status === 'fulfilled' ? historicalResult.value : null;
    const live = ensoResult.status === 'fulfilled' ? ensoResult.value : null;
    if (data) {
      const rain = recent(data.RAINFALL_DATA);
      const sugar = recent(data.SUGAR_DATA);
      const ethanol = recent(data.ETHANOL_DATA);
      show('rain', rain.map(x => x.year), rain.map(x => x.rainfallMm), 'mm', data.RAINFALL_BASELINE_MM, 'Annual totals · baseline 1,152.7 mm');
      show('sugar', sugar.map(x => x.season), sugar.map(x => x.prodLmt), 'LMT', data.SUGAR_BASELINE_LMT, 'Season production · baseline 90.0 LMT');
      show('ethanol', ethanol.map(x => x.season), ethanol.map(x => x.prodCrL), 'crore L', data.ETHANOL_BASELINE_CR_L, 'Season production · baseline 120.0 crore L');
    }
    const rows = recent(live?.history);
    if (live?.latest && rows.length) show('enso', rows.map(x => `${x.season} ${x.year}`), rows.map(x => x.value), '°C RONI', 0, `${live.latest.phase} · ${live.latest.strength} · latest ${live.latest.season} ${live.latest.year}`);
  };
  load();
  document.addEventListener('themechange', load);
})();
