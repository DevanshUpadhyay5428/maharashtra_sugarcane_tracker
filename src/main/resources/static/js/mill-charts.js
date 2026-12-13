const ledgerFields = ['caneCrushedMt', 'sugarMt', 'ethanolKl', 'bagasseMt', 'molassesMt'];
let ledger = [];
let historicalData;
let ensoSnapshot;

async function getJson(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    return response.json();
}

const charts = {};

function chartColors() {
    const styles = getComputedStyle(document.documentElement);
    const color = name => styles.getPropertyValue(name).trim();
    return {
        text: color('--color-base-content'),
        grid: `color-mix(in srgb, ${color('--color-base-content')} 14%, transparent)`,
        cane: color('--color-info'), sugar: color('--color-primary'),
        ethanol: color('--color-accent'), bagasse: color('--color-secondary'), molasses: color('--color-warning')
    };
}

function destroyChart(id) {
    if (!charts[id]) return;
    charts[id].destroy();
    delete charts[id];
}

function showChartFallback(scope, message) {
    document.querySelectorAll(`${scope} .chart-canvas-wrap`).forEach(wrap => {
        wrap.innerHTML = `<p class="form-help">${message}</p>`;
    });
}

function makeChart(id, type, labels, datasets, unit, options = {}) {
    destroyChart(id);
    const canvas = document.getElementById(id);
    if (!canvas || !window.Chart) return;
    const colors = chartColors();
    charts[id] = new Chart(canvas, {
        type,
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { labels: { color: colors.text, usePointStyle: true } },
                tooltip: { callbacks: { label: context => `${context.dataset.label}: ${Number(context.raw).toLocaleString('en-IN')} ${unit}` } }
            },
            scales: {
                x: { title: { display: true, text: options.xTitle || 'Year / season', color: colors.text }, grid: { display: false }, ticks: { color: colors.text, maxRotation: 0, autoSkip: true } },
                y: { beginAtZero: options.beginAtZero !== false, suggestedMin: options.suggestedMin, suggestedMax: options.suggestedMax, title: { display: true, text: unit, color: colors.text }, grid: { color: colors.grid }, ticks: { color: colors.text, callback: value => Number(value).toLocaleString('en-IN') } }
            }
        }
    });
}

function renderLedgerTable() {
    const rows = document.getElementById('mill-ledger-rows');
    const status = document.getElementById('ledger-status');
    if (!rows || !status) return;

    if (ledger.length === 0) {
        rows.innerHTML = '<tr><td colspan="7" class="py-8 text-center"><strong class="block">No production years recorded yet</strong><span class="mt-1 block text-sm text-base-content/70">Enter your first season above. Saved years will appear here and stay linked to this mill account.</span></td></tr>';
        status.textContent = 'Your mill ledger is ready. Save a production year to get started.';
        return;
    }

    const format = value => Number(value).toLocaleString('en-IN');
    rows.innerHTML = ledger.map(row => `
        <tr>
            <td class="font-semibold">${row.year}</td>
            ${ledgerFields.map(field => `<td class="text-right font-mono-num">${format(row[field])}</td>`).join('')}
            <td><button class="btn btn-ghost btn-xs" type="button" data-edit-year="${row.year}">Edit</button></td>
        </tr>
    `).join('');
    status.textContent = `${ledger.length} production ${ledger.length === 1 ? 'year' : 'years'} saved to this mill account.`;
    rows.querySelectorAll('[data-edit-year]').forEach(button => button.addEventListener('click', () => {
        const row = ledger.find(record => record.year === Number(button.dataset.editYear));
        if (!row) return;
        const form = document.getElementById('mill-ledger-form');
        form.elements.year.value = row.year;
        ledgerFields.forEach(field => { form.elements[field].value = row[field]; });
        status.textContent = `Editing ${row.year}; save to update this year's production record.`;
        form.elements.year.focus();
    }));
}

async function loadLedger() {
    try {
        ledger = await getJson('/api/mill/ledger');
        ledger.sort((a, b) => a.year - b.year);
        renderLedgerTable();
    } catch (error) {
        console.error('Could not load mill production records.', error);
        const rows = document.getElementById('mill-ledger-rows');
        const status = document.getElementById('ledger-status');
        if (rows) rows.innerHTML = '<tr><td colspan="7" class="py-6 text-center text-error">Could not load mill records. Refresh the page to try again.</td></tr>';
        if (status) status.textContent = 'There was a problem loading your mill records.';
    }
}

async function renderStateCharts() {
    if (!window.Chart) {
        showChartFallback('#panel-state', 'Chart.js could not load. Connect to the network and reload to view charts.');
        return;
    }
    try {
        historicalData ??= await getJson('/api/analytics/historical');
        ensoSnapshot ??= await getJson('/api/enso', { cache: 'no-store' }).catch(() => historicalData.ENSO_LIVE || null);
    } catch {
        showChartFallback('#panel-state', 'Historical data could not load. Refresh the page to try again.');
        return;
    }
    const data = historicalData;
    const ensoStatus = document.getElementById('mill-enso-status');
    const ensoStale = document.getElementById('mill-enso-stale');
    if (ensoStatus && ensoSnapshot?.latest) {
        const latest = ensoSnapshot.latest;
        ensoStatus.textContent = `${ensoSnapshot.index} · ${latest.season} ${latest.year} · ${latest.phase}, ${latest.strength} · Source: NOAA CPC, updated ${new Date(ensoSnapshot.lastUpdated).toLocaleString()}`;
        if (ensoStale) ensoStale.hidden = !ensoSnapshot.stale;
    } else if (ensoStatus) {
        ensoStatus.textContent = 'NOAA CPC unavailable; showing the bundled ENSO fallback.';
        if (ensoStale) { ensoStale.hidden = false; ensoStale.textContent = 'Offline / fallback'; }
    }
    const colors = chartColors();
    const lineReference = (value, labels, label, color = colors.ethanol) => ({ type: 'line', label, data: labels.map(() => value), borderColor: color, pointRadius: 0, borderDash: [5, 4], borderWidth: 1.5 });
    const enso = data.ENSO_DATA;
    const rainfall = data.RAINFALL_DATA;
    const sugar = data.SUGAR_DATA;
    const ethanol = data.ETHANOL_DATA;
    const harvest = data.HARVEST_CRUSH_DATA;

    makeChart('canvas-enso-trend', 'line', enso.map(row => row.season ? `${row.season} ${row.year}` : row.year), [
        { label: 'Historical ONI reference snapshot', data: enso.map(row => row.oniPeak), borderColor: colors.sugar, backgroundColor: colors.sugar + '22', fill: true, tension: .25, pointRadius: 0 },
        lineReference(.5, enso, 'El Niño threshold (+0.5°C)'),
        lineReference(-.5, enso, 'La Niña threshold (−0.5°C)', colors.cane)
    ], '°C', { beginAtZero: false, suggestedMin: -1.5, suggestedMax: 3 });
    makeChart('canvas-rainfall-trend', 'bar', rainfall.map(row => row.year), [
        { label: 'Rainfall', data: rainfall.map(row => row.rainfallMm), backgroundColor: rainfall.map(row => Number(row.year) === 2026 ? colors.ethanol : colors.cane), borderRadius: 3 },
        lineReference(data.RAINFALL_BASELINE_MM, rainfall, 'Baseline', colors.sugar)
    ], 'mm');
    makeChart('canvas-sugar-trend', 'bar', sugar.map(row => row.season), [
        { label: 'Sugar production', data: sugar.map(row => row.prodLmt), backgroundColor: colors.cane, borderRadius: 3 },
        lineReference(data.SUGAR_BASELINE_LMT, sugar, 'Baseline', colors.sugar)
    ], 'Lakh MT', { xTitle: 'Season' });
    makeChart('canvas-ethanol-trend', 'bar', ethanol.map(row => row.season), [
        { label: 'Ethanol production', data: ethanol.map(row => row.prodCrL), backgroundColor: colors.ethanol, borderRadius: 3 },
        lineReference(data.ETHANOL_BASELINE_CR_L, ethanol, 'Baseline', colors.sugar)
    ], 'Crore Litres', { xTitle: 'Season' });
    makeChart('canvas-harvest-crush-trend', 'line', harvest.map(row => row.season), [
        { label: 'Harvested', data: harvest.map(row => row.harvestedMmt), borderColor: colors.cane, backgroundColor: colors.cane + '22', fill: true, tension: .25, pointRadius: 3 },
        { label: 'Crushed', data: harvest.map(row => row.crushedMmt), borderColor: colors.sugar, backgroundColor: colors.sugar + '22', fill: true, tension: .25, pointRadius: 3 },
        lineReference(data.HARVEST_CRUSH_BASELINE_MMT, harvest, '85 million MT baseline', colors.ethanol)
    ], 'Million MT', { xTitle: 'Season' });
}

function selectTab(tab) {
    const isWeighbridge = tab.id === 'tab-weighbridge';
    const isLedger = tab.id === 'tab-ledger';
    const isState = tab.id === 'tab-state';

    const tabList = ['tab-weighbridge', 'tab-ledger', 'tab-state'];
    const panelList = ['panel-weighbridge', 'panel-ledger', 'panel-state'];

    tabList.forEach((id, idx) => {
        const el = document.getElementById(id);
        const panel = document.getElementById(panelList[idx]);
        if (!el || !panel) return;
        const active = el === tab;
        el.setAttribute('aria-selected', String(active));
        el.classList.toggle('tab-active', active);
        el.tabIndex = active ? 0 : -1;
        panel.hidden = !active;
    });

    if (isState) {
        renderStateCharts();
    } else if (isLedger) {
        loadLedger();
    } else if (isWeighbridge && window.MillPortal) {
        window.MillPortal.recalculateLivePricing();
    }
}

document.querySelectorAll('[role="tab"]').forEach(tab => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const next = document.getElementById(event.key === 'ArrowRight' ? 'tab-state' : 'tab-ledger');
        selectTab(next);
        next.focus();
    });
});

document.getElementById('mill-ledger-form').addEventListener('submit', async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const year = Number(form.get('year'));
    const row = { year, ...Object.fromEntries(ledgerFields.map(key => [key, Number(form.get(key))])) };
    if (!Number.isInteger(year) || year < 2000 || year > 2040 || ledgerFields.some(key => form.get(key) === '' || !Number.isFinite(row[key]) || row[key] < 0)) {
        document.getElementById('ledger-status').textContent = 'Enter a year from 2000 to 2040 and non-negative production values.';
        return;
    }
    const csrf = document.querySelector('meta[name="_csrf"]')?.content;
    const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.content;
    const status = document.getElementById('ledger-status');
    try {
        await getJson('/api/mill/ledger', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...(csrf && csrfHeader ? { [csrfHeader]: csrf } : {}) },
            body: JSON.stringify(row)
        });
        await loadLedger();
        status.textContent = `Year ${year} saved to this mill account.`;
    } catch (error) {
        console.error('Could not save mill production record.', error);
        status.textContent = 'Could not save this year. Check your connection and try again.';
    }
});

loadLedger();
document.addEventListener('themechange', () => {
    if (!document.getElementById('panel-state').hidden) renderStateCharts();
});
