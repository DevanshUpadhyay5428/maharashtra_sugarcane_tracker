/**
 * ============================================================================
 * MahaCane Tracker — Interactive Map Engine
 * File: src/components/map_engine.js
 * Provides:
 *   - High-precision interactive SVG & Leaflet hybrid geospatial visualization
 *     of Maharashtra's Western & Central Sugarcane Belt (Kolhapur, Sangli,
 *     Satara, Pune, Solapur, Ahilyanagar).
 *   - Real-time route line rendering, waypoint telemetry, distance & transit
 *     time HUD, and interactive zoom/pan/layer controls.
 * ============================================================================
 */

window.MapEngine = (function () {
  const renderedMaps = new Map();
  const leafletMaps = new Map();
  const routeTimers = new Map();
  // Bounding box for Maharashtra Sugar Belt (Lat 16.2°N to 20.2°N, Lng 73.5°E to 76.0°E)
  const BOUNDS = {
    minLat: 16.20,
    maxLat: 20.10,
    minLng: 73.50,
    maxLng: 76.10
  };

  function projectToSvg(lat, lng, width, height) {
    const padX = 48;
    const padY = 42;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    const normX = (lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng);
    const normY = 1 - (lat - BOUNDS.minLat) / (BOUNDS.maxLat - BOUNDS.minLat);

    const x = Math.max(28, Math.min(width - 28, padX + normX * usableW));
    const y = Math.max(28, Math.min(height - 28, padY + normY * usableH));
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  }

  function renderSvgCorridorMap(containerId, config) {
    const el = document.getElementById(containerId);
    if (!el) return;
    renderedMaps.set(containerId, config);

    const plotLat = parseFloat(config.plotLat) || 16.6912;
    const plotLng = parseFloat(config.plotLng) || 74.2448;
    const millLat = parseFloat(config.millLat) || 16.7325;
    const millLng = parseFloat(config.millLng) || 74.6042;
    const plotLabel = config.plotLabel || 'Farmer Plot';
    const millLabel = config.millLabel || 'Target Sugar Mill';
    const corridorName = config.highwayCorridor || 'NH-48 / SH-192 Corridor';
    const metrics = config.metrics || window.MahaData.routeMetricsFallback(plotLat, plotLng, millLat, millLng);

    const W = 760;
    const H = 380;
    const pPlot = projectToSvg(plotLat, plotLng, W, H);
    const pMill = projectToSvg(millLat, millLng, W, H);

    // Compute curved Bezier control point for realistic highway arc
    const midX = (pPlot.x + pMill.x) / 2;
    const midY = (pPlot.y + pMill.y) / 2;
    const dx = pMill.x - pPlot.x;
    const dy = pMill.y - pPlot.y;
    const ctrlX = Number((midX - dy * 0.18).toFixed(1));
    const ctrlY = Number((midY + dx * 0.18).toFixed(1));

    // Render all 6 major Maharashtra Sugar Mills as background reference nodes
    const allMillsSvg = window.MahaData.SUGAR_MILLS.map(function (m) {
      const pt = projectToSvg(m.lat, m.lng, W, H);
      const isSelected =
        Math.abs(m.lat - millLat) < 0.01 && Math.abs(m.lng - millLng) < 0.01;
      if (isSelected) return '';
      return (
        '<g class="opacity-60 hover:opacity-100 transition-opacity">' +
        '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="4.5" fill="var(--color-primary)" stroke="var(--color-base-100)" stroke-width="1.5" />' +
        '<text x="' + (pt.x + 8) + '" y="' + (pt.y + 3) + '" fill="var(--color-base-content)" font-size="10" font-family="Inter, sans-serif">' +
        m.district +
        '</text>' +
        '</g>'
      );
    }).join('');

    // River / Basin contour paths (Godavari, Bhima, Nira, Krishna, Panchganga)
    const riverPaths =
      '<path d="M 90 70 Q 250 85 430 110 T 700 135" fill="none" stroke="var(--color-info)" stroke-width="2" stroke-dasharray="3 3" opacity="0.45" />' +
      '<path d="M 110 185 Q 290 200 470 225 T 690 250" fill="none" stroke="var(--color-info)" stroke-width="2.5" opacity="0.35" />' +
      '<path d="M 140 245 Q 240 285 350 335" fill="none" stroke="var(--color-info)" stroke-width="2.5" opacity="0.4" />';

    // NH-48 & NH-65 Highway spine
    const highwaySpine =
      '<path d="M 165 145 L 210 240 L 235 310 L 265 345" fill="none" stroke="var(--color-base-content)" stroke-width="3" opacity="0.35" />' +
      '<path d="M 165 145 L 360 195 L 540 230" fill="none" stroke="var(--color-base-content)" stroke-width="2.5" opacity="0.3" />';

    el.innerHTML =
      '<div class="relative w-full rounded-xl overflow-hidden border border-base-300 bg-neutral shadow-inner">' +
      '  <!-- Top Geospatial Telemetry Bar -->' +
      '  <div class="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-neutral border-b border-base-300 text-xs text-neutral-content/80">' +
      '    <div class="flex items-center gap-2">' +
      '      <span class="inline-block w-2 h-2 rounded-full bg-primary/10 animate-pulse"></span>' +
      '      <span class="font-semibold text-neutral-content">Maharashtra GIS Cane Corridor</span>' +
      '      <span class="text-neutral-content/75 hidden sm:inline">| ' + corridorName + '</span>' +
      '    </div>' +
      '    <div class="flex items-center gap-3 font-mono-num">' +
      '      <span class="px-2 py-0.5 rounded bg-primary text-primary-content border border-primary/40">Dist: <strong>' + (metrics.source === 'unavailable' ? 'Unavailable' : metrics.roadKm + ' km') + '</strong></span>' +
      '      <span class="px-2 py-0.5 rounded bg-warning text-warning-content border border-warning/40">ETA: <strong>' + (metrics.source === 'unavailable' ? 'Unavailable' : metrics.formattedTime) + '</strong></span>' +
      '    </div>' +
      '  </div>' +
      '  <!-- SVG Geospatial Viewport -->' +
      '  <div class="relative w-full bg-base-200">' +
      '    <svg viewBox="0 0 ' + W + ' ' + H + '" class="w-full h-auto block select-none" role="img" aria-label="Interactive Route Map between Farmer Plot and Sugar Mill">' +
      '      <defs>' +
      '        <pattern id="grid-' + containerId + '" width="38" height="38" patternUnits="userSpaceOnUse">' +
      '          <path d="M 38 0 L 0 0 0 38" fill="none" stroke="var(--color-base-300)" stroke-width="0.8" />' +
      '        </pattern>' +
      '        <linearGradient id="routeGrad-' + containerId + '" x1="0%" y1="0%" x2="100%" y2="0%">' +
      '          <stop offset="0%" stop-color="var(--color-primary)" />' +
      '          <stop offset="50%" stop-color="var(--color-accent)" />' +
      '          <stop offset="100%" stop-color="var(--color-info)" />' +
      '        </linearGradient>' +
      '      </defs>' +
      '      <rect width="' + W + '" height="' + H + '" fill="url(#grid-' + containerId + ')" />' +
      '      <!-- Regional Zone Watermarks -->' +
      '      <text x="58" y="62" fill="var(--color-base-content)" opacity=".45" font-size="20" font-weight="800" letter-spacing="2">GODAVARI / AHILYANAGAR ZONE</text>' +
      '      <text x="410" y="180" fill="var(--color-base-content)" opacity=".45" font-size="20" font-weight="800" letter-spacing="2">BHIMA / SOLAPUR BELT</text>' +
      '      <text x="55" y="348" fill="var(--color-base-content)" opacity=".45" font-size="20" font-weight="800" letter-spacing="2">KRISHNA-PANCHGANGA BASIN</text>' +
      riverPaths +
      highwaySpine +
      allMillsSvg +
      '      <!-- Active Route Glow & Animated Path -->' +
      '      <path d="M ' + pPlot.x + ' ' + pPlot.y + ' Q ' + ctrlX + ' ' + ctrlY + ' ' + pMill.x + ' ' + pMill.y + '" fill="none" stroke="var(--color-primary)" stroke-width="7" stroke-linecap="round" opacity="0.24" />' +
      '      <path d="M ' + pPlot.x + ' ' + pPlot.y + ' Q ' + ctrlX + ' ' + ctrlY + ' ' + pMill.x + ' ' + pMill.y + '" fill="none" stroke="url(#routeGrad-' + containerId + ')" stroke-width="3.2" stroke-linecap="round" class="route-line-animated" />' +
      '      <!-- Midpoint Distance Callout Pill -->' +
      '      <g transform="translate(' + ctrlX + ',' + ctrlY + ')">' +
      '        <rect x="-58" y="-13" width="116" height="24" rx="12" fill="var(--color-base-100)" stroke="var(--color-base-300)" stroke-width="1.2" />' +
      '        <text x="0" y="3" text-anchor="middle" fill="var(--color-base-content)" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace">' +
      metrics.roadKm + ' km • ' + metrics.formattedTime +
      '</text>' +
      '      </g>' +
      '      <!-- Pickup Plot Marker (Origin) -->' +
      '      <g transform="translate(' + pPlot.x + ',' + pPlot.y + ')">' +
      '        <circle cx="0" cy="0" r="14" fill="var(--color-primary)" opacity="0.22" />' +
      '        <circle cx="0" cy="0" r="7" fill="var(--color-primary)" stroke="var(--color-base-100)" stroke-width="2" />' +
      '        <rect x="-78" y="-36" width="156" height="22" rx="5" fill="var(--color-primary)" stroke="var(--color-base-100)" stroke-width="1" />' +
      '        <text x="0" y="-21" text-anchor="middle" fill="var(--color-primary-content)" font-size="10" font-weight="600">PLOT: ' +
      plotLabel.slice(0, 22) +
      '</text>' +
      '      </g>' +
      '      <!-- Target Sugar Mill Marker (Destination) -->' +
      '      <g transform="translate(' + pMill.x + ',' + pMill.y + ')">' +
      '        <circle cx="0" cy="0" r="15" fill="var(--color-accent)" opacity="0.24" />' +
      '        <circle cx="0" cy="0" r="7.5" fill="var(--color-accent)" stroke="var(--color-base-100)" stroke-width="2" />' +
      '        <rect x="-88" y="13" width="176" height="22" rx="5" fill="var(--color-accent)" stroke="var(--color-base-100)" stroke-width="1" />' +
      '        <text x="0" y="28" text-anchor="middle" fill="var(--color-accent-content)" font-size="10" font-weight="600">MILL: ' +
      millLabel.slice(0, 24) +
      '</text>' +
      '      </g>' +
      '    </svg>' +
      '  </div>' +
      '  <!-- Bottom Coordinate & Freight Telemetry Footer -->' +
      '  <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 px-4 py-2.5 bg-neutral border-t border-base-300 text-xs text-neutral-content">' +
      '    <div>' +
      '      <span class="text-neutral-content/75 block">Pickup Plot GPS</span>' +
      '      <span class="font-mono-num text-neutral-content font-semibold">' + plotLat.toFixed(4) + '°N, ' + plotLng.toFixed(4) + '°E</span>' +
      '    </div>' +
      '    <div>' +
      '      <span class="text-neutral-content/75 block">Mill Gate GPS</span>' +
      '      <span class="font-mono-num text-neutral-content font-semibold">' + millLat.toFixed(4) + '°N, ' + millLng.toFixed(4) + '°E</span>' +
      '    </div>' +
      '    <div>' +
      '      <span class="text-neutral-content/75 block">Est. Road Distance</span>' +
      '      <span class="font-mono-num font-semibold text-neutral-content">' + metrics.roadKm + ' km (Highway)</span>' +
      '    </div>' +
      '    <div>' +
      '      <span class="text-neutral-content/75 block">Benchmark Freight</span>' +
      '      <span class="font-mono-num text-neutral-content font-semibold">₹' + metrics.suggestedRatePerMt + ' / MT</span>' +
      '    </div>' +
      '    <div class="col-span-2 sm:col-span-4 text-right">' + routeSourceBadge(metrics) + '</div>' +
      '  </div>' +
      '</div>';

    return metrics;
  }

  function routeSourceBadge(metrics) {
    if (metrics.source === 'loading') return '<span class="badge badge-ghost">Fetching route…</span>';
    if (metrics.source === 'unavailable') return '<span class="badge badge-warning">Route unavailable</span>';
    const live = metrics.source === 'ors' || metrics.source === 'osrm';
    const label = metrics.source === 'offline' ? 'Offline / cached' : live ? 'Live route' : 'Estimated route';
    const tone = metrics.source === 'offline' ? 'badge-warning' : live ? 'badge-success' : 'badge-ghost';
    return '<span class="badge ' + tone + '">' + label + '</span>';
  }

  function renderEmptyMap(containerId, config) {
    const el = document.getElementById(containerId);
    if (!el) return;
    renderedMaps.set(containerId, config);
    if (routeTimers.has(containerId)) clearTimeout(routeTimers.get(containerId));
    routeTimers.delete(containerId);
    const oldMap = leafletMaps.get(containerId);
    if (oldMap) oldMap.remove();
    leafletMaps.delete(containerId);
    const leafletId = containerId + '-leaflet';
    el.innerHTML = '<div class="flex items-center justify-between gap-2 p-3 bg-neutral text-neutral-content">' +
      '<span class="font-semibold">Maharashtra cane corridor</span><span class="badge badge-ghost">No pickup selected</span></div>' +
      '<div id="' + leafletId + '" class="w-full bg-base-200" style="height:360px" role="application" aria-label="Maharashtra corridor map with no selected requests"></div>' +
      '<div class="px-3 py-2 text-xs bg-neutral text-neutral-content"><span>© OpenStreetMap contributors</span></div>';
    if (!window.L) {
      document.getElementById(leafletId).innerHTML = '<div class="h-full grid place-items-center text-sm text-base-content/70">Map tiles unavailable.</div>';
      return;
    }
    const map = window.L.map(leafletId, { scrollWheelZoom: false }).setView([18.6, 75.4], 7);
    leafletMaps.set(containerId, map);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    map.whenReady(() => map.invalidateSize());
  }

  function renderCorridorMap(containerId, config) {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (config.empty) return renderEmptyMap(containerId, config);
    const plotLat = Number(config.plotLat) || 16.6912;
    const plotLng = Number(config.plotLng) || 74.2448;
    const millLat = Number(config.millLat) || 16.7325;
    const millLng = Number(config.millLng) || 74.6042;
    const fallback = window.MahaData.routeMetricsFallback(plotLat, plotLng, millLat, millLng);
    const initial = Object.assign({}, fallback, { source: 'loading', cached: false });
    renderedMaps.set(containerId, config);

    if (!window.L) {
      renderSvgCorridorMap(containerId, Object.assign({}, config, { metrics: initial }));
      window.MahaData.fetchRouteMetrics(plotLat, plotLng, millLat, millLng, fallback, true).then(function (metrics) {
        if (document.getElementById(containerId)) {
          renderSvgCorridorMap(containerId, Object.assign({}, config, { metrics: metrics }));
          if (typeof config.onMetrics === 'function') config.onMetrics(metrics);
        }
      });
      return initial;
    }

    const oldMap = leafletMaps.get(containerId);
    if (oldMap) oldMap.remove();
    const leafletId = containerId + '-leaflet';
    el.innerHTML = '<div class="flex flex-wrap items-center justify-between gap-2 p-3 bg-neutral text-neutral-content">' +
      '<span class="font-semibold">' + (config.highwayCorridor || 'Maharashtra cane corridor') + '</span>' +
      '<span class="flex items-center gap-2"><span data-route-summary>' + fallback.roadKm + ' km · ' + fallback.formattedTime + '</span><span data-route-source>' + routeSourceBadge(initial) + '</span></span>' +
      '</div><div id="' + leafletId + '" class="w-full bg-base-200" style="height:360px" role="application" aria-label="Map showing the plot to mill route"></div>' +
      '<div class="flex justify-between gap-2 px-3 py-2 text-xs bg-neutral text-neutral-content"><span>' + Number(plotLat).toFixed(4) + ', ' + Number(plotLng).toFixed(4) + ' → ' + Number(millLat).toFixed(4) + ', ' + Number(millLng).toFixed(4) + '</span><span>© OpenStreetMap contributors</span></div>';

    const map = window.L.map(leafletId, { scrollWheelZoom: false });
    leafletMaps.set(containerId, map);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    const plot = [plotLat, plotLng];
    const mill = [millLat, millLng];
    const plotMarker = window.L.marker(plot).addTo(map);
    const millMarker = window.L.marker(mill).addTo(map);
    const plotTitle = document.createElement('span'); plotTitle.textContent = config.plotLabel || 'Farmer plot'; plotMarker.bindPopup(plotTitle);
    const millTitle = document.createElement('span'); millTitle.textContent = config.millLabel || 'Target sugar mill'; millMarker.bindPopup(millTitle);
    if (config.enablePlotPlacement && typeof config.onPlotSelect === 'function') {
      map.getContainer().style.cursor = 'crosshair';
      map.on('click', event => config.onPlotSelect(event.latlng));
    }
    let routeLayer;

    function drawRoute(metrics) {
      if (routeLayer) {
        map.removeLayer(routeLayer);
        routeLayer = undefined;
      }
      if (metrics.source !== 'unavailable') {
        const coords = metrics.geometry && metrics.geometry.coordinates;
        const points = Array.isArray(coords) && coords.length > 1
          ? coords.map(point => [Number(point[1]), Number(point[0])]) : [plot, mill];
        routeLayer = window.L.polyline(points, {
          color: getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim(),
          weight: 5,
          opacity: .9
        }).addTo(map);
        map.fitBounds(window.L.latLngBounds(points.concat([plot, mill])).pad(.15));
      }
      const distance = el.querySelector('[data-route-summary]');
      const source = el.querySelector('[data-route-source]');
      if (distance) distance.textContent = metrics.source === 'unavailable' ? 'Route unavailable' : metrics.roadKm + ' km · ' + metrics.formattedTime;
      if (source) source.innerHTML = routeSourceBadge(metrics);
      if (typeof config.onMetrics === 'function') config.onMetrics(metrics);
    }

    drawRoute(initial);
    map.whenReady(() => map.invalidateSize());
    if (routeTimers.has(containerId)) clearTimeout(routeTimers.get(containerId));
    routeTimers.set(containerId, setTimeout(() => {
      window.MahaData.fetchRouteMetrics(plotLat, plotLng, millLat, millLng, fallback, true).then(drawRoute);
    }, 300));
    return initial;
  }

  document.addEventListener('themechange', function () {
    renderedMaps.forEach(function (config, containerId) {
      renderCorridorMap(containerId, config);
    });
  });

  return {
    renderCorridorMap: renderCorridorMap
  };
})();
