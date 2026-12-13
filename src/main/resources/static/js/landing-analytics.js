(() => {
let historicalData;
let seasonParameters = null;
let currentQuery = '';
const tablePages = new Map();
const TABLE_ROW_LIMIT = 15;
const plotWeather = new Map();
const number = value => Number(value).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const safe = value => String(value ?? '—').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const signed = value => `${Number(value) > 0 ? '+' : ''}${number(value)}%`;
const chartColors = () => { const c = window.MahaCharts.colors(); return { text: c.text, grid: c.grid, green: c.primary, greenFill: c.primaryFill, teal: c.info, tealFill: c.infoFill, orange: c.accent, orangeFill: c.accentFill }; };

function renderRows(id, rows, columns) {
    const tbody = document.getElementById(id);
    const pageCount = Math.ceil(rows.length / TABLE_ROW_LIMIT);
    const page = Math.min(tablePages.get(id) || 0, Math.max(pageCount - 1, 0));
    tablePages.set(id, page);
    tbody.innerHTML = rows.slice(page * TABLE_ROW_LIMIT, (page + 1) * TABLE_ROW_LIMIT).map(row => `<tr>${columns.map(column => {
        const value = column(row);
        return `<td>${value && value.html ? value.html : safe(value)}</td>`;
    }).join('')}</tr>`).join('');
    const pagination = document.querySelector(`[data-pagination="${id}"]`);
    if (pagination) {
        pagination.hidden = pageCount <= 1;
        pagination.querySelector('[data-page-action="prev"]').disabled = page === 0;
        pagination.querySelector('[data-page-action="next"]').disabled = page >= pageCount - 1;
        pagination.querySelector('[data-page-status]').textContent = `Page ${page + 1} of ${pageCount}`;
    }
}

function badge(value) {
    const tone = /neutral|normal|surplus|la niña/i.test(value) ? 'badge-success' : /deficient|deficit|elnino|el niño/i.test(value) ? 'badge-warning' : 'badge-success';
    return { html: `<span class="badge ${tone}">${safe(value)}</span>` };
}

let plotWeatherLoading = true;

function weatherSourceBadge(source, stale, loading = false) {
    if (loading) return '<span class="badge badge-ghost">Fetching live…</span>';
    if (source === 'unavailable') return '<span class="badge badge-warning">Weather unavailable</span>';
    const label = stale || source === 'offline' ? 'Offline / cached' : `Live · ${safe(source)}`;
    const tone = stale || source === 'offline' ? 'badge-warning' : 'badge-success';
    return `<span class="badge ${tone}">${label}</span>`;
}

function renderPlotRows(data, query = '') {
    const rows = data.PLOT_LOCATIONS.map(plot => Object.assign({}, plot, { weather: plotWeather.get(plot.id) || plot.weather, liveLoaded: plotWeather.has(plot.id) }));
    const filtered = rows.filter(row => JSON.stringify(row).toLowerCase().includes(query.toLowerCase()));
    renderRows('plot-rows', filtered, [
        r => `${r.label} (${r.id})`,
        r => `${r.lat}, ${r.lng}`,
        r => r.soilType,
        r => {
            if (!r.liveLoaded && plotWeatherLoading) {
                return { html: `Fetching live weather from API…<br>${weatherSourceBadge('loading', false, true)}` };
            }
            if (r.weather.source === 'unavailable') {
                return { html: `Weather unavailable.<br>${weatherSourceBadge('unavailable', true)}` };
            }
            return { html: `${number(r.weather.currentTempC)}°C · ${safe(r.weather.condition)} · ${number(r.weather.humidityPct)}% humidity · ${number(r.weather.windKmh)} km/h wind · ${number(r.weather.rainProbPct)}% rain chance<br>${weatherSourceBadge(r.weather.source || 'offline', r.weather.stale)}` };
        },
        r => !r.liveLoaded && plotWeatherLoading ? 'Fetching field advisory…' : r.weather.source === 'unavailable' ? 'Field advisory unavailable.' : `${r.weather.soilStatus}. ${r.weather.advisory}`,
        r => !r.liveLoaded && plotWeatherLoading ? 'Loading 4-day forecast…' : r.weather.source === 'unavailable' ? 'Forecast unavailable.' : r.weather.forecast.map(day => `${day.day}: ${day.highC}/${day.lowC}°C, ${number(day.rainMm)} mm, ${day.fieldState}`).join(' · ')
    ]);
}

async function loadPlotWeather(data, refresh = true) {
    plotWeatherLoading = true;
    renderPlotRows(data, currentQuery);
    await Promise.all(data.PLOT_LOCATIONS.map(async plot => {
        const weather = await window.MahaData.fetchWeather(plot.lat, plot.lng, plot.weather, refresh);
        plotWeather.set(plot.id, weather);
        renderPlotRows(data, currentQuery);
    }));
    plotWeatherLoading = false;
    renderPlotRows(data, currentQuery);
    const liveEntry = [...plotWeather.values()].find(w => w && !w.stale && w.source !== 'offline');
    if (liveEntry) {
        window.dispatchEvent(new CustomEvent('maha-live-weather-loaded', {
            detail: { source: liveEntry.source || 'Open-Meteo', lastUpdated: liveEntry.lastUpdated || new Date().toISOString() }
        }));
    }
}

function createChart(id, type, labels, datasets, unit, beginAtZero = true) {
    window.MahaCharts.create(id, type, labels, datasets, unit, { beginAtZero });
}

function drawCharts(data) {
    if (!window.Chart) {
        document.querySelectorAll('.chart-fallback').forEach(note => { note.hidden = false; });
        return;
    }
    const enso = data.ENSO_DATA;
    const rainfall = data.RAINFALL_DATA;
    const sugar = data.SUGAR_DATA;
    const ethanol = data.ETHANOL_DATA;
    const harvest = data.HARVEST_CRUSH_DATA;
    const colors = chartColors();
    const ref = (rows, value, label, color) => ({ type: 'line', label, data: rows.map(() => value), borderColor: color, pointRadius: 0, borderDash: [5, 4], borderWidth: 1.5 });

    createChart('canvas-enso-trend', 'line', enso.map(row => row.season ? `${row.season} ${row.year}` : row.year), [
        { label: 'Historical ONI peaks (reference snapshot)', data: enso.map(row => row.oniPeak), borderColor: colors.green, backgroundColor: colors.greenFill, fill: true, tension: .25, pointRadius: 0 },
        ref(enso, data.ENSO_BASELINE_RULES.elNinoThreshold, 'El Niño threshold (+0.5°C)', colors.orange),
        ref(enso, data.ENSO_BASELINE_RULES.laNinaThreshold, 'La Niña threshold (−0.5°C)', colors.teal)
    ], '°C', false);
    createChart('canvas-rainfall-trend', 'bar', rainfall.map(row => row.year), [
        { label: 'Rainfall', data: rainfall.map(row => row.rainfallMm), backgroundColor: rainfall.map(row => Number(row.year) === 2026 ? colors.orange : colors.teal), borderRadius: 3 },
        ref(rainfall, data.RAINFALL_BASELINE_MM, 'State baseline', colors.green)
    ], 'mm');
    createChart('canvas-sugar-trend', 'bar', sugar.map(row => row.season), [
        { label: 'Sugar production', data: sugar.map(row => row.prodLmt), backgroundColor: colors.teal, borderRadius: 3 },
        ref(sugar, data.SUGAR_BASELINE_LMT, 'State baseline', colors.green)
    ], 'Lakh MT');
    createChart('canvas-ethanol-trend', 'bar', ethanol.map(row => row.season), [
        { label: 'Ethanol production', data: ethanol.map(row => row.prodCrL), backgroundColor: colors.orange, borderRadius: 3 },
        ref(ethanol, data.ETHANOL_BASELINE_CR_L, 'State baseline', colors.green)
    ], 'Crore Litres');
    createChart('canvas-harvest-crush-trend', 'line', harvest.map(row => row.season), [
        { label: 'Harvested', data: harvest.map(row => row.harvestedMmt), borderColor: colors.teal, backgroundColor: colors.tealFill, fill: true, tension: .25, pointRadius: 3 },
        { label: 'Crushed', data: harvest.map(row => row.crushedMmt), borderColor: colors.green, backgroundColor: colors.greenFill, fill: true, tension: .25, pointRadius: 3 },
        ref(harvest, data.HARVEST_CRUSH_BASELINE_MMT, 'State baseline', colors.orange)
    ], 'Million MT');
}

function populateTables(data, query = '') {
    if (query !== currentQuery) tablePages.clear();
    currentQuery = query;
    const contains = row => JSON.stringify(row).toLowerCase().includes(query.toLowerCase());
    const filtered = rows => rows.filter(contains);
    renderRows('enso-rows', filtered(data.ENSO_DATA), [r => r.year, r => `${number(r.oniPeak)} °C`, r => badge(r.statusBadge), r => r.intensityCategory, r => Number(r.year) === 2026 ? 'Snapshot · see live status' : 'Historical reference snapshot']);
    renderRows('rainfall-rows', filtered(data.RAINFALL_DATA), [r => r.year, r => `${number(r.rainfallMm)} mm`, r => signed(r.pctDeviation), r => badge(r.category), r => r.patternNote]);
    renderRows('sugar-rows', filtered(data.SUGAR_DATA), [r => r.season, r => `${number(r.prodLmt)} LMT`, r => signed(r.pctDeviation), r => r.cycleTag, r => r.notes]);
    renderRows('ethanol-rows', filtered(data.ETHANOL_DATA), [r => r.season, r => `${number(r.prodCrL)} Cr L`, r => signed(r.pctDeviation), r => r.policyTag, r => r.notes]);
    renderRows('harvest-rows', filtered(data.HARVEST_CRUSH_DATA), [r => r.season, r => number(r.harvestedMmt), r => signed(r.harvestDevPct), r => number(r.crushedMmt), r => signed(r.crushDevPct), r => `${number(r.utilizationPct)}%`, r => badge(r.status), r => r.eventLabel, r => r.notes]);
    const frpHeader = document.querySelector('[data-season-frp-column]');
    if (frpHeader) frpHeader.hidden = !seasonParameters;
    const millColumns = [r => `${r.name} (${r.millId})`, r => `${r.district} · ${r.zone}`, r => `${r.lat}, ${r.lng}`, r => number(r.capacityTcd), r => number(r.distilleryKlpd)];
    if (seasonParameters) millColumns.push(() => `₹${number(seasonParameters.frpPerMt)} / MT · ${seasonParameters.seasonLabel} · ${seasonParameters.source}`);
    millColumns.push(r => `${number(r.avgRecoveryPct)}%`, r => r.corridor);
    renderRows('mill-rows', filtered(data.SUGAR_MILLS), millColumns);
    renderPlotRows(data, query);
    const rowCount = data.ENSO_DATA.length + data.RAINFALL_DATA.length + data.SUGAR_DATA.length + data.ETHANOL_DATA.length + data.HARVEST_CRUSH_DATA.length;
    document.getElementById('history-status').textContent = query ? `Showing rows matching “${query}”.` : `All ${rowCount} historical rows and ${data.SUGAR_MILLS.length} mill plus ${data.PLOT_LOCATIONS.length} plot reference records loaded.`;
}

document.querySelectorAll('[data-page-action]').forEach(button => {
    button.addEventListener('click', () => {
        const pagination = button.closest('[data-pagination]');
        const id = pagination.dataset.pagination;
        const page = tablePages.get(id) || 0;
        tablePages.set(id, page + (button.dataset.pageAction === 'next' ? 1 : -1));
        if (historicalData) populateTables(historicalData, currentQuery);
    });
});

function setEnsoMeta(snapshot, fallback = false) {
    const note = document.getElementById('enso-source-note');
    const live = document.getElementById('enso-live-summary');
    const difference = document.getElementById('enso-difference-note');
    const stale = document.getElementById('enso-stale-badge');
    const synopsis = document.getElementById('enso-synopsis');
    if (!snapshot?.latest) {
        if (note) note.textContent = 'NOAA CPC unavailable; showing the bundled ENSO fallback.';
        if (stale) { stale.hidden = false; stale.textContent = 'Offline / fallback'; }
        return;
    }
    const latest = snapshot.latest;
    const updated = snapshot.lastUpdated ? new Date(snapshot.lastUpdated).toLocaleString() : 'date unavailable';
    if (note) note.textContent = `Historical table below is a reference snapshot. Source: project prototype dataset.`;
    if (live) live.textContent = `${snapshot.index} · ${latest.season} ${latest.year} · ${latest.value}°C · ${latest.phase}, ${latest.strength} · Source: NOAA CPC, updated ${updated}${snapshot.stale ? ' · stale' : ''}`;
    const staticLatest = historicalData?.ENSO_DATA?.find(row => Number(row.year) === 2026);
    if (difference && staticLatest && Math.abs(Number(staticLatest.oniPeak) - Number(latest.value)) >= 0.1) {
        difference.hidden = false;
        difference.textContent = `The live RONI value (${latest.value}°C) differs from the 2026 ONI snapshot (+${staticLatest.oniPeak}°C); these are separate indexes.`;
    }
    if (stale) stale.hidden = !snapshot.stale;
    if (synopsis && snapshot.synopsis) {
        synopsis.hidden = false;
        synopsis.textContent = `${snapshot.issued ? `NOAA CPC synopsis (${snapshot.issued}): ` : 'NOAA CPC synopsis: '}${snapshot.synopsis}`;
    }
    if (fallback && stale) { stale.hidden = false; stale.textContent = 'Offline / fallback'; }
}

async function loadHistoricalData() {
    const status = document.getElementById('history-status');
    loadPlotWeather(window.MahaData);
    try {
        try {
            const response = await fetch('/api/analytics/historical?refresh=true', { cache: 'no-store', headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            historicalData = await response.json();
        } catch (apiError) {
            if (window.MAHA_LEGACY_MODE && window.MahaData) historicalData = Object.assign({}, window.MahaData);
            else throw apiError;
        }
        let snapshot = historicalData.ENSO_LIVE || null;
        try {
            const frpResponse = await fetch('/api/season-parameters/current', { cache: 'no-store', headers: { Accept: 'application/json' } });
            if (frpResponse.ok) seasonParameters = await frpResponse.json();
        } catch { /* Hide the statutory FRP column when no season source is available. */ }
        try {
            const ensoResponse = await fetch('/api/enso?refresh=true', { cache: 'no-store', headers: { Accept: 'application/json' } });
            if (ensoResponse.ok) snapshot = await ensoResponse.json();
        } catch { /* Keep the static or persisted historical response. */ }
        if (snapshot) historicalData.ENSO_LIVE = snapshot;
        setEnsoMeta(snapshot, !snapshot);
        populateTables(historicalData);
        drawCharts(historicalData);
        document.getElementById('history-search').addEventListener('input', event => populateTables(historicalData, event.target.value.trim()));
        window.dispatchEvent(new Event('maha-analytics-loaded'));
        loadInsights();
        setInterval(() => loadPlotWeather(historicalData, true), 30 * 60 * 1000);
    } catch {
        if (status) status.textContent = 'Historical analytics could not load. Refresh the page to try again.';
    }
}

async function loadInsights() {
    const tbody = document.getElementById('insights-rows');
    if (!tbody) return;
    const labels = [
        'Rainfall deviation (Y) vs crushing (Y+1)',
        'Rainfall deviation vs crushing (same year)',
        'ONI peak vs rainfall deviation',
        'Crushed cane vs sugar production'
    ];
    try {
        const response = await fetch('/api/analytics/insights', { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error();
        const rows = await response.json();
        tbody.innerHTML = rows.map((row, i) => `<tr><td>${safe(labels[i] || row.label)}</td><td class="font-mono tabular-nums">${Number(row.r).toFixed(2)}</td><td class="font-mono tabular-nums">${Number(row.n)}</td></tr>`).join('');
    } catch {
        tbody.innerHTML = '<tr><td colspan="3">Insights are temporarily unavailable.</td></tr>';
    }
}

loadHistoricalData();
document.addEventListener('themechange', () => { if (historicalData) drawCharts(historicalData); });
})();
