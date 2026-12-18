const state = { shipments: [], locations: [], route: [], risk: {}, historical: null, historicalUnavailable: false, weatherAlerts: [], demoMode: false };

const demoData = {
    shipments: [
        { shipmentId: 'SHP-MH-2401', originHub: 'Satara Sugar Hub', destinationHub: 'Pune Warehouse', quantityTonnes: 96, harvestDate: '2026-08-04', elNinoRiskLevel: 'LOW', currentStatus: 'IN_TRANSIT' },
        { shipmentId: 'SHP-MH-2402', originHub: 'Pune Warehouse', destinationHub: 'Mumbai Port (JNPT)', quantityTonnes: 124, harvestDate: '2026-08-18', elNinoRiskLevel: 'MEDIUM', currentStatus: 'IN_TRANSIT' },
        { shipmentId: 'SHP-MH-2403', originHub: 'Satara Sugar Hub', destinationHub: 'Nagpur Export Terminal', quantityTonnes: 72, harvestDate: '2026-09-02', elNinoRiskLevel: 'HIGH', currentStatus: 'DELAYED' },
        { shipmentId: 'SHP-MH-2404', originHub: 'Pune Warehouse', destinationHub: 'Mumbai Port (JNPT)', quantityTonnes: 148, harvestDate: '2026-09-11', elNinoRiskLevel: 'LOW', currentStatus: 'DELIVERED' },
        { shipmentId: 'SHP-MH-2405', originHub: 'Mumbai Port (JNPT)', destinationHub: 'Nagpur Export Terminal', quantityTonnes: 110, harvestDate: '2026-10-03', elNinoRiskLevel: 'MEDIUM', currentStatus: 'IN_TRANSIT' },
        { shipmentId: 'SHP-MH-2406', originHub: 'Satara Sugar Hub', destinationHub: 'Pune Warehouse', quantityTonnes: 88, harvestDate: '2026-10-12', elNinoRiskLevel: 'LOW', currentStatus: 'IN_TRANSIT' }
    ],
    locations: [{ name: 'Satara Sugar Hub', locationType: 'ORIGIN', city: 'Satara', state: 'Maharashtra', country: 'India' }, { name: 'Pune Warehouse', locationType: 'WAREHOUSE', city: 'Pune', state: 'Maharashtra', country: 'India' }, { name: 'Mumbai Port (JNPT)', locationType: 'PORT', city: 'Navi Mumbai', state: 'Maharashtra', country: 'India' }, { name: 'Nagpur Export Terminal', locationType: 'TERMINAL', city: 'Nagpur', state: 'Maharashtra', country: 'India' }],
    route: [{ nodeId: 'NODE-1', locationName: 'Satara Sugar Hub', locationCity: 'Satara', disrupted: false }, { nodeId: 'NODE-2', locationName: 'Pune Warehouse', locationCity: 'Pune', disrupted: false }, { nodeId: 'NODE-3', locationName: 'Mumbai Port (JNPT)', locationCity: 'Navi Mumbai', disrupted: false }, { nodeId: 'NODE-4', locationName: 'Nagpur Export Terminal', locationCity: 'Nagpur', disrupted: false }],
    risk: { overallRisk: 'MEDIUM', message: 'Demo corridor data is active while the live API is unavailable.' }
};

const api = async (url, options) => {
    const csrf = document.querySelector('meta[name="_csrf"]')?.content;
    const header = document.querySelector('meta[name="_csrf_header"]')?.content;
    const method = options?.method?.toUpperCase() || 'GET';
    const hasJsonBody = typeof options?.body === 'string';
    const headers = {
        ...(hasJsonBody ? { 'Content-Type': 'application/json' } : {}),
        ...(options?.headers || {}),
        ...(method !== 'GET' && csrf && header ? { [header]: csrf } : {})
    };
    const response = await fetch(url, { cache: 'no-store', ...options, headers });
    if (!response.ok) {
        let detail = '';
        try {
            const text = await response.text();
            if (text) {
                try {
                    const json = JSON.parse(text);
                    detail = json.message || json.detail || json.error || text;
                } catch {
                    detail = text;
                }
            }
        } catch { /* ignore body read error */ }
        const error = new Error(detail ? `${response.status} ${detail}` : `${response.status} ${response.statusText}`.trim());
        error.status = response.status;
        throw error;
    }
    return response.status === 204 ? null : response.json();
};
const escapeHtml = value => String(value ?? '-').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const badge = value => {
    const text = String(value ?? 'UNKNOWN');
    const tone = /HIGH|DISRUPT|DELAY/i.test(text) ? 'badge-error'
        : /MEDIUM|WARN|VULNERABLE/i.test(text) ? 'badge-warning'
        : /LOW|DELIVERED|OPERATIONAL|CLEAR/i.test(text) ? 'badge-success'
        : 'badge-neutral';
    return `<span class="badge ${tone}">${escapeHtml(text.replaceAll('_', ' '))}</span>`;
};
const table = (headers, rows, emptyMessage = 'No records available yet.') => rows.length ? `<div class="table-wrap"><table class="table table-zebra w-full"><thead><tr>${headers.map(header => `<th>${header}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>` : `<div class="empty-state">${escapeHtml(emptyMessage)}</div>`;
const row = cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`;

function routeMarkup(full) {
    if (!state.route.length) return '<div class="empty-state">Route data unavailable.</div>';
    return state.route.map((node, index) => `${index ? '<span class="route-arrow">-></span>' : ''}<div class="route-node ${node.disrupted ? 'disrupted' : ''}"><span class="node-label">NODE ${String(index + 1).padStart(2, '0')}</span>${node.disrupted ? badge('DISRUPTED') : '<span class="online-dot"></span>'}<strong>${escapeHtml(node.name || node.locationName || node.nodeId || node.hubName)}</strong><small>${escapeHtml(node.status || node.riskLevel || node.locationCity || 'PRIMARY CORRIDOR')}</small>${full && !node.disrupted ? `<button class="btn btn-sm btn-error btn-soft reroute" data-node="${escapeHtml(node.nodeId || node.id || node.name)}">Reroute</button>` : ''}</div>`).join('');
}
function renderRoute() {
    document.querySelectorAll('[data-route]').forEach(target => target.innerHTML = routeMarkup(document.body.dataset.page === 'route'));
    document.querySelectorAll('.reroute').forEach(button => button.onclick = () => reroute(button.dataset.node));
}
function renderTables() {
    const shipments = state.shipments.map(item => row([`<span class="mono">${escapeHtml(item.shipmentId)}</span>`, escapeHtml(item.originHub), escapeHtml(item.destinationHub), `${escapeHtml(item.quantityTonnes)} t`, badge(item.elNinoRiskLevel), badge(item.currentStatus)]));
    const locations = state.locations.map(item => row([`<strong>${escapeHtml(item.name)}</strong>`, badge(item.locationType), escapeHtml(item.city), escapeHtml(item.state), escapeHtml(item.country)]));
    const tables = { shipments: table(['Shipment', 'Origin', 'Destination', 'Tonnes', 'Risk', 'Status'], shipments), 'recent-shipments': table(['Shipment', 'Origin', 'Destination', 'Tonnes', 'Risk', 'Status'], shipments.slice(0, 6)), locations: table(['Hub', 'Type', 'City', 'State', 'Country'], locations) };
    Object.entries(tables).forEach(([name, html]) => document.querySelectorAll(`[data-table="${name}"]`).forEach(target => target.innerHTML = html));
}
function renderRiskChart() {
    const chart = document.querySelector('[data-risk-chart]');
    if (!chart) return;
    const counts = ['HIGH', 'MEDIUM', 'LOW'].map(level => ({ level, count: state.shipments.filter(item => String(item.elNinoRiskLevel).toUpperCase() === level).length }));
    const maximum = Math.max(...counts.map(item => item.count), 1);
    chart.innerHTML = counts.map(item => `<div class="chart-row"><span>${item.level}</span><div class="chart-track"><i class="chart-bar chart-${item.level.toLowerCase()}" style="width:${Math.max(8, item.count / maximum * 100)}%"></i></div><strong>${item.count}</strong></div>`).join('');
}
function renderVolumeChart() {
    const chart = document.querySelector('[data-volume-chart]');
    if (!chart) return;
    const totals = new Map();
    state.shipments.forEach(item => {
        const month = /^\d{4}-\d{2}/.exec(item.harvestDate || '')?.[0];
        if (month && Number.isFinite(Number(item.quantityTonnes))) totals.set(month, (totals.get(month) || 0) + Number(item.quantityTonnes));
    });
    const months = [...totals].sort(([a], [b]) => a.localeCompare(b));
    if (!months.length) { chart.innerHTML = '<div class="empty-state">No dated shipment records to chart.</div>'; return; }
    const maximum = Math.max(...months.map(([, tonnes]) => tonnes));
    chart.innerHTML = months.map(([month, tonnes]) => `<div class="chart-row"><span>${new Date(`${month}-01T00:00:00`).toLocaleDateString([], { month: 'short', year: '2-digit', timeZone: 'UTC' })}</span><div class="chart-track"><i class="chart-bar chart-low" style="width:${tonnes / maximum * 100}%"></i></div><strong>${tonnes.toLocaleString()} t</strong></div>`).join('');
}
function riskSummary() {
    const shipments = state.shipments || [];
    const route = state.route || [];
    const count = (value, fallback) => value !== undefined && value !== null && Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : fallback;
    const shipmentRiskCount = level => shipments.filter(item => String(item.elNinoRiskLevel || item.riskLevel || '').toUpperCase() === level).length;
    const high = count(state.risk.highRiskCount, shipmentRiskCount('HIGH'));
    const medium = count(state.risk.mediumRiskCount, shipmentRiskCount('MEDIUM'));
    const disrupted = count(state.risk.disruptedHubs, route.filter(node => node.disrupted).length);
    const total = count(state.risk.totalShipments, shipments.length);
    const nodes = count(state.risk.corridorNodes, route.length);
    const level = state.risk.overallRisk ? String(state.risk.overallRisk).toUpperCase()
        : high > 0 || disrupted > 0 ? 'HIGH' : medium > 0 ? 'MEDIUM' : total > 0 ? 'LOW' : 'NO DATA';
    const message = state.risk.message || state.risk.summary || (total === 0 && nodes === 0
        ? 'No shipment or corridor risk data is available.'
        : `${high} high-risk ${high === 1 ? 'shipment' : 'shipments'} and ${medium} medium-risk ${medium === 1 ? 'shipment' : 'shipments'}; ${disrupted} of ${nodes} corridor ${nodes === 1 ? 'hub' : 'hubs'} disrupted.`);
    return { level, high, medium, disrupted, total, nodes, message };
}
function riskTextClass(level) {
    return level === 'HIGH' ? 'text-error' : level === 'MEDIUM' ? 'text-warning' : level === 'LOW' ? 'text-success' : 'text-base-content';
}
function latestByYear(rows) {
    return Array.isArray(rows) ? rows.reduce((latest, row) => !latest || Number(row.year) > Number(latest.year) ? row : latest, null) : null;
}
function renderTripRiskCard(item) {
    const hazards = item.hazards || [];
    const riskBadge = item.riskLevel === 'SEVERE'
        ? '<span class="badge badge-error">SEVERE RISK</span>'
        : item.riskLevel === 'WARNING'
            ? '<span class="badge badge-warning">WEATHER WARNING</span>'
            : '<span class="badge badge-success">LOW RISK</span>';
    const channelBadge = item.channel === 'MILL_OUTBOUND'
        ? '<span class="badge badge-warning badge-outline">MILL OUTBOUND</span>'
        : '<span class="badge badge-success badge-outline">FARMLAND → MILL</span>';
    const hazardHtml = hazards.length
        ? `<div class="space-y-2 mt-2">${hazards.map(h => `<div class="p-2.5 rounded-lg border ${h.severity === 'SEVERE' ? 'bg-error/10 border-error/40 text-error' : 'bg-warning/10 border-warning/40'} text-xs"><strong>${escapeHtml(h.title)}:</strong> ${escapeHtml(h.message)}</div>`).join('')}</div>`
        : '<p class="text-xs text-base-content/70 mt-2">No weather hazards detected along this route for the selected date and time.</p>';
    const reqNotice = item.rescheduleRequested
        ? `<div class="mt-2 p-2 rounded-lg bg-warning/15 border border-warning/40 text-xs"><strong>Reschedule Requested by Logistics:</strong> ${escapeHtml(item.rescheduleNote || 'Please update shipment date or time.')}</div>`
        : '';
    const rescheduleForm = item.canReschedule
        ? `<form class="mt-3 pt-3 border-t border-base-300 flex flex-wrap items-end gap-2" data-reschedule-form data-trip-id="${escapeHtml(item.tripId)}" data-channel="${escapeHtml(item.channel)}">
                <label class="text-xs font-semibold">New Date<input type="date" name="date" value="${escapeHtml(item.scheduledDate || '')}" required class="input input-bordered input-xs block mt-1"></label>
                <label class="text-xs font-semibold">New Time Window<input type="text" name="window" maxlength="80" value="${escapeHtml(item.scheduledWindow || '')}" placeholder="e.g. 06:00 AM - 10:00 AM" class="input input-bordered input-xs block mt-1"></label>
                <button type="submit" class="btn btn-primary btn-xs">Change Date / Time</button>
           </form>`
        : '';
    const requestBtn = item.canRequestReschedule
        ? `<form class="mt-3 pt-3 border-t border-base-300 flex flex-wrap items-center gap-2" data-request-reschedule-form data-trip-id="${escapeHtml(item.tripId)}" data-channel="${escapeHtml(item.channel)}">
                <input type="text" name="note" placeholder="Optional reason (e.g. heavy rain / fog)" class="input input-bordered input-xs flex-1 min-w-[180px]">
                <button type="submit" class="btn btn-warning btn-xs"${item.rescheduleRequested ? ' disabled' : ''}>${item.rescheduleRequested ? 'Reschedule Requested' : 'Request Reschedule'}</button>
           </form>`
        : '';
    return `<article class="card bg-base-100 text-base-content border border-base-300 card-body p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-xs font-bold">${escapeHtml(item.tripId)}</span>
                ${channelBadge}
                <span class="badge badge-ghost badge-sm">${escapeHtml(item.status)}</span>
            </div>
            ${riskBadge}
        </div>
        <div class="text-sm font-semibold mt-1">${escapeHtml(item.routeLabel)}</div>
        <div class="text-xs text-base-content/75">Scheduled: <strong>${escapeHtml(item.scheduledDate || 'Not set')}</strong>${item.scheduledWindow ? ` (${escapeHtml(item.scheduledWindow)})` : ''} · ${escapeHtml(item.quantityMt)} MT${item.cargoLabel ? ` · ${escapeHtml(item.cargoLabel)}` : ''}</div>
        ${hazardHtml}
        ${reqNotice}
        ${rescheduleForm}
        ${requestBtn}
    </article>`;
}
function bindAlertActions(root) {
    root.querySelectorAll('[data-reschedule-form]').forEach(form => {
        form.onsubmit = async e => {
            e.preventDefault();
            const id = form.dataset.tripId;
            const channel = form.dataset.channel;
            const date = form.date.value;
            const win = form.window.value;
            const url = channel === 'MILL_OUTBOUND'
                ? `/api/mill-shipments/${encodeURIComponent(id)}/schedule`
                : `/api/trips/${encodeURIComponent(id)}/schedule`;
            const body = channel === 'MILL_OUTBOUND'
                ? { pickupDate: date, pickupWindow: win }
                : { harvestDate: date, harvestWindow: win };
            try {
                await api(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
                notify(`Updated schedule for ${id}`);
                await load();
            } catch (err) {
                notify(`Reschedule failed: ${err.message}`);
            }
        };
    });
    root.querySelectorAll('[data-request-reschedule-form]').forEach(form => {
        form.onsubmit = async e => {
            e.preventDefault();
            const id = form.dataset.tripId;
            const channel = form.dataset.channel;
            const note = form.note.value;
            const url = channel === 'MILL_OUTBOUND'
                ? `/api/mill-shipments/${encodeURIComponent(id)}/reschedule-request`
                : `/api/trips/${encodeURIComponent(id)}/reschedule-request`;
            try {
                await api(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ note }) });
                notify(`Reschedule requested for ${id}`);
                await load();
            } catch (err) {
                notify(`Request failed: ${err.message}`);
            }
        };
    });
}
function renderWeatherAlerts() {
    document.querySelectorAll('[data-alerts]').forEach(target => {
        const all = state.weatherAlerts || [];
        const current = all.filter(item => item.bucket === 'CURRENT');
        const upcoming = all.filter(item => item.bucket === 'UPCOMING');
        target.innerHTML = `
            <section class="space-y-3 mb-6">
                <h2 class="text-lg font-bold">Current Trips (${current.length})</h2>
                ${current.length ? `<div class="space-y-3">${current.map(renderTripRiskCard).join('')}</div>` : '<div class="empty-state">No current trips.</div>'}
            </section>
            <section class="space-y-3">
                <h2 class="text-lg font-bold">Upcoming Trips (${upcoming.length})</h2>
                ${upcoming.length ? `<div class="space-y-3">${upcoming.map(renderTripRiskCard).join('')}</div>` : '<div class="empty-state">No upcoming trips.</div>'}
            </section>`;
        bindAlertActions(target);
    });
}
function renderPage() {
    const summary = riskSummary();
    const metric = (name, value) => document.querySelectorAll(`[data-metric=\"${name}\"]`).forEach(target => target.textContent = value);
    metric('shipments', state.shipments.length); metric('route', state.route.length); metric('locations', state.locations.length); metric('risk', summary.level);
    document.querySelectorAll('[data-metric=\"risk\"]').forEach(target => { target.classList.remove('text-error', 'text-warning', 'text-success', 'text-base-content'); target.classList.add(riskTextClass(summary.level)); });
    document.querySelectorAll('[data-risk-note]').forEach(target => target.textContent = summary.message);
    updateSyncTime();
    renderRoute(); renderTables(); renderRiskChart(); renderVolumeChart();
    document.querySelectorAll('[data-route-status]').forEach(target => target.textContent = state.route.some(node => node.disrupted) ? 'Disruption detected. Reroute the corridor around an affected node.' : 'Status: route running normally via primary corridor nodes.');
    document.querySelectorAll('[data-risk-summary]').forEach(target => target.innerHTML = `<div>${badge(summary.level)}</div><p>${escapeHtml(summary.message)}</p>`);
    document.querySelectorAll('[data-signals]').forEach(target => {
        const tripAlerts = state.weatherAlerts || [];
        if (!tripAlerts.length) {
            target.innerHTML = '<div class="empty-state">No current or upcoming trips.</div>';
            return;
        }
        target.innerHTML = `<div class="space-y-3">${tripAlerts.map(renderTripRiskCard).join('')}</div>`;
        bindAlertActions(target);
    });
}
function updateSyncTime() {
    const time = `SYNC ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    document.querySelectorAll('[data-sync]').forEach(target => target.textContent = time);
}
function scheduleSyncTimeUpdate() {
    window.setTimeout(() => {
        updateSyncTime();
        scheduleSyncTimeUpdate();
    }, 60_000 - Date.now() % 60_000);
}
async function load() {
    const page = document.body.dataset.page;
    const pageEndpoints = {
        dashboard: [['shipments', '/api/sugarcane-shipments'], ['route', '/api/route-tracker/route'], ['risk', '/api/route-tracker/risk-summary']],
        shipments: [['shipments', '/api/sugarcane-shipments']],
        locations: [['locations', '/api/locations']],
        route: [['route', '/api/route-tracker/route'], ['risk', '/api/route-tracker/risk-summary']],
        alerts: [['weatherAlerts', '/api/alerts']]
    };
    const endpoints = [...(pageEndpoints[page] || [])];
    if (page === 'dashboard' && !endpoints.some(([key]) => key === 'weatherAlerts')) endpoints.push(['weatherAlerts', '/api/alerts']);
    if (document.querySelector('[data-metric=\"locations\"]') && !endpoints.some(([key]) => key === 'locations')) endpoints.push(['locations', '/api/locations']);
    let forbidden = false;
    state.demoMode = false;
    const results = await Promise.all(endpoints.map(async ([key, url]) => {
        try { return [key, await api(url)]; }
        catch (error) { if (error.status === 403) { forbidden = true; return [key, undefined]; } state.demoMode = true; return [key, demoData[key]]; }
    }));
    Object.assign(state, Object.fromEntries(results.filter(([, value]) => value !== undefined)));
    renderPage();
    if (page === 'alerts') renderWeatherAlerts();
    if (state.demoMode && !forbidden) notify('Live API unavailable. Showing demo data.');
}
async function reroute(node) { try { await api(`/api/route-tracker/reroute/${encodeURIComponent(node)}`, { method: 'POST' }); await load(); notify(`Route updated around ${node}`); } catch (error) { notify(`Reroute failed: ${error.message}`); } }
function notify(message) { window.AppUI.showToast('Update', message); }

document.querySelectorAll('[data-menu]').forEach(button => button.onclick = () => {
    const sidebar = document.querySelector('#sidebar');
    const isOpen = sidebar.classList.toggle('open');
    button.setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('.sidebar .nav-link > span:first-child')
  .forEach((el, i) => { el.textContent = String(i + 1).padStart(2, '0'); });
document.querySelectorAll('[data-action="disrupt"]').forEach(button => button.onclick = () => { const node = state.route.find(item => !item.disrupted); if (node) api(`/api/route-tracker/disrupt/${encodeURIComponent(node.nodeId || node.id || node.name)}`, { method: 'POST' }).then(load).catch(error => notify(error.message)); });
document.querySelectorAll('[data-action="reset"]').forEach(button => button.onclick = () => api('/api/route-tracker/reset', { method: 'POST' }).then(load).catch(error => notify(error.message)));
document.querySelectorAll('[data-action="show-form"]').forEach(button => button.onclick = () => document.querySelector('[data-shipment-form]').classList.remove('hidden'));
document.querySelectorAll('[data-action="hide-form"]').forEach(button => button.onclick = () => document.querySelector('[data-shipment-form]').classList.add('hidden'));
document.querySelectorAll('[data-create-shipment]').forEach(form => form.onsubmit = async event => { event.preventDefault(); const payload = Object.fromEntries(new FormData(form)); payload.quantityTonnes = Number(payload.quantityTonnes); try { await api('/api/sugarcane-shipments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }); form.reset(); document.querySelector('[data-shipment-form]').classList.add('hidden'); await load(); notify('Shipment created successfully'); } catch (error) { form.querySelector('[data-form-error]').textContent = error.message; } });
document.querySelectorAll('[data-date]').forEach(target => target.textContent = new Date().toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }));
updateSyncTime();
scheduleSyncTimeUpdate();
document.addEventListener('visibilitychange', () => { if (!document.hidden) updateSyncTime(); });
window.addEventListener('maha-live-update', () => load());
if (new URLSearchParams(location.search).has('new')) document.querySelector('[data-shipment-form]')?.classList.remove('hidden');
load();
document.addEventListener('DOMContentLoaded', () => window.lucide?.createIcons());
