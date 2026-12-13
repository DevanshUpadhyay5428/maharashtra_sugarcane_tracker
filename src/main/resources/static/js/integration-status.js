(() => {
  document.addEventListener('DOMContentLoaded', async () => {
    const footer = document.createElement('footer');
    footer.className = 'integration-status text-xs text-base-content/70 border-t border-base-300 px-4 py-2';
    footer.setAttribute('aria-live', 'polite');
    const main = document.querySelector('.app-main');
    (main || document.body).appendChild(footer);
    if (window.MAHA_LEGACY_MODE) {
      footer.textContent = 'Live browser APIs (NOAA / Open-Meteo / OSRM) · © OpenStreetMap contributors';
      return;
    }

    let browserWeather = null;
    const age = value => {
      if (!value) return 'no update';
      const mins = Math.max(0, Math.floor((Date.now() - Date.parse(value)) / 60000));
      return mins < 1 ? 'updated just now' : 'updated ' + mins + ' min ago';
    };

    async function refreshStatus() {
      try {
        const response = await fetch('/api/integration-status', { cache: 'no-store', headers: { Accept: 'application/json' } });
        const contentType = response.headers.get('content-type') || '';
        if (!response.ok || !contentType.includes('application/json')) throw new Error('status unavailable');
        const data = await response.json();
        const wx = (data.weather?.state !== 'ok' && browserWeather)
          ? { source: browserWeather.source, state: 'ok', lastSuccess: browserWeather.lastUpdated }
          : data.weather;
        footer.textContent = `Weather: ${age(wx.lastSuccess)} (${wx.source || 'Open-Meteo'})${wx.state !== 'ok' ? ' · cached' : ''} · ENSO: ${data.enso.source || 'NOAA CPC'}, ${age(data.enso.lastSuccess)}${data.enso.state !== 'ok' ? ' · cached' : ''} · Routes: ${data.routes.source || 'OSRM'}${data.routes.state !== 'ok' ? ' · estimate' : ''} · © OpenStreetMap contributors`;
      } catch (_) {
        if (browserWeather) {
          footer.textContent = `Weather: ${age(browserWeather.lastUpdated)} (${browserWeather.source}) · © OpenStreetMap contributors`;
        } else {
          footer.textContent = 'Checking live integration status… · © OpenStreetMap contributors';
        }
      }
    }

    window.addEventListener('maha-live-weather-loaded', event => {
      if (event.detail) browserWeather = event.detail;
      refreshStatus();
    });
    window.addEventListener('maha-analytics-loaded', refreshStatus);
    document.addEventListener('ensoupdate', refreshStatus);
    await refreshStatus();
  });
})();
