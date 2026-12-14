/**
 * ============================================================================
 * MahaCane Tracker — Logistics & Transport Portal
 * File: src/components/logistics_portal.js
 * Features:
 *   1. Trip Marketplace & Request Queue (browse farmer requests, filter, select)
 *   2. Interactive Map View (pickup plot, highway corridor, drop-off sugar mill)
 *   3. Dynamic Fare Bidding (synced Total Fare ₹ & Rate ₹/MT with instant submit)
 *   4. Weather Integration & 4-Day Field Condition Forecasting at Pickup Location
 * ============================================================================
 */

window.LogisticsPortal = (function () {
  let queueFilter = 'all'; // 'all' | 'open' | 'awarded'
  let channelFilter = 'all'; // 'all' | 'farmer' | 'mill'
  let isSubmittingBid = false;
  const weatherByPlot = new Map();
  let weatherRefreshTimer;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function sourceBadge(source, stale, loading, labelPrefix) {
    if (loading) return '<span class="badge badge-ghost">Fetching live…</span>';
    if (source === 'unavailable') return '<span class="badge badge-warning">' + (labelPrefix || 'Data') + ' unavailable</span>';
    const label = stale || source === 'offline' ? 'Offline / cached' : 'Live · ' + escapeHtml(source || 'API');
    const tone = stale || source === 'offline' ? 'badge-warning' : 'badge-success';
    return '<span class="badge ' + tone + '">' + label + '</span>';
  }

  function loadWeather(plot, container, refresh) {
    return window.MahaData.fetchWeather(plot.lat, plot.lng, plot.weather, refresh).then(function (weather) {
      weatherByPlot.set(plot.id, weather);
      const current = window.AppStore.getState().trips.find(function (trip) {
        return trip.tripId === window.AppStore.getState().selectedLogisticsTripId;
      });
      const activePlot = window.MahaData.PLOT_LOCATIONS.find(function (candidate) {
        return candidate.id === (current && current.plotId) || candidate.district === (current && current.district);
      }) || window.MahaData.PLOT_LOCATIONS[0];
      if (container && activePlot.id === plot.id && document.getElementById('app-root') === container) render(container);
      return weather;
    });
  }

  function setQueueFilter(filterVal) {
    queueFilter = filterVal;
    const container = document.getElementById('app-root');
    if (container) render(container);
  }

  function setChannelFilter(channelVal) {
    channelFilter = channelVal;
    const container = document.getElementById('app-root');
    if (container) render(container);
  }

  function selectTrip(tripId) {
    window.AppStore.selectLogisticsTrip(tripId);
    const state = window.AppStore.getState();
    state.selectedLogisticsSelection = { channel: 'farmer', id: tripId };
    const container = document.getElementById('app-root');
    if (container) render(container);
  }

  function selectMillShipment(shipmentTripId) {
    window.AppStore.selectLogisticsMillShipment(shipmentTripId);
    const container = document.getElementById('app-root');
    if (container) render(container);
  }

  async function markMillInTransit(shipmentTripId) {
    const updated = await window.AppStore.markMillShipmentInTransit(shipmentTripId);
    if (updated && window.AppUI) {
      window.AppUI.showToast('Mill Shipment Dispatched', shipmentTripId + ' marked In Transit.', 'emerald');
    }
  }

  function syncBidRate(sourceField, quantityMt) {
    const totalEl = document.getElementById('logistics-bid-total');
    const rateEl = document.getElementById('logistics-bid-rate');
    if (!totalEl || !rateEl || !quantityMt) return;
    if (sourceField === 'rate') {
      if (rateEl.value === '') { totalEl.value = ''; return; }
      const rate = parseFloat(rateEl.value);
      if (Number.isFinite(rate)) totalEl.value = Math.round(rate * quantityMt);
    } else {
      if (totalEl.value === '') { rateEl.value = ''; return; }
      const total = parseFloat(totalEl.value);
      if (Number.isFinite(total)) rateEl.value = Number((total / quantityMt).toFixed(2));
    }
  }

  async function handleBidSubmit(event, tripId, channel) {
    if (event) event.preventDefault();
    if (isSubmittingBid || !tripId) return;
    isSubmittingBid = true;

    const form = event && event.target ? event.target : null;
    const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    const prevBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting bid…';
    }

    const totalEl = document.getElementById('logistics-bid-total');
    const etaEl = document.getElementById('logistics-bid-eta');
    const vehTypeEl = document.getElementById('logistics-bid-vehtype');
    const vehRegEl = document.getElementById('logistics-bid-vehreg');
    const notesEl = document.getElementById('logistics-bid-notes');

    const payload = {
      proposedFareInr: totalEl ? totalEl.value : 18000,
      etaPickupHrs: etaEl ? etaEl.value : 2.0,
      vehicleType: vehTypeEl ? vehTypeEl.value : 'Heavy Cane Truck (25 MT)',
      vehicleRegNo: vehRegEl ? vehRegEl.value : '',
      notes: notesEl ? notesEl.value : ''
    };

    try {
      const newBid = channel === 'mill'
        ? await window.AppStore.submitMillShipmentBid(tripId, payload)
        : await window.AppStore.submitTransporterBid(tripId, payload);

      if (newBid && window.AppUI) {
        window.AppUI.showToast(
          'Bid Submitted (' + newBid.bidId + ')',
          'Quoted ₹' + Number(newBid.proposedFareInr || 0).toLocaleString('en-IN') + ' (₹' + Math.round(newBid.ratePerMtInr || 0) + '/MT) for ' + tripId + '.',
          'emerald'
        );
      } else if (window.AppUI) {
        window.AppUI.showToast(
          'Bid Not Submitted',
          window.AppStore.getState().apiError || 'Unable to submit bid.',
          'rose'
        );
      }
    } finally {
      isSubmittingBid = false;
      if (submitBtn && document.body.contains(submitBtn)) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = prevBtnHtml;
      }
    }
  }

  function renderWeatherIcon(iconType) {
    if (iconType === 'rain-heavy') {
      return (
        '<svg class="w-6 h-6 text-error" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">' +
        '  <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15zm5 4l-1 2m5-2l-1 2m5-2l-1 2" />' +
        '</svg>'
      );
    }
    if (iconType === 'rain-light') {
      return (
        '<svg class="w-6 h-6 text-info" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">' +
        '  <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15zm6 4v2m4-2v2" />' +
        '</svg>'
      );
    }
    if (iconType === 'sun-cloud') {
      return (
        '<svg class="w-6 h-6 text-warning" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">' +
        '  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />' +
        '</svg>'
      );
    }
    return (
      '<svg class="w-6 h-6 text-warning" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">' +
      '  <circle cx="12" cy="12" r="5" />' +
      '  <path stroke-linecap="round" stroke-linejoin="round" d="M12 2v2m0 16v2m10-10h-2M4 12H2m15.364 6.364l-1.414-1.414M6.05 6.05L4.636 4.636m12.728 0l-1.414 1.414M6.05 17.95l-1.414 1.414" />' +
      '</svg>'
    );
  }

  function render(container) {
    const state = window.AppStore.getState();
    const user = state.currentUser;
    if (!user) { container.innerHTML = ''; const notice = document.createElement('div'); notice.className = state.apiError ? 'alert alert-error' : 'alert alert-info'; notice.textContent = state.apiError || 'Loading your logistics account…'; container.appendChild(notice); return; }

    const farmerTrips = (state.trips || []).map(function (t) { return Object.assign({}, t, { _channel: 'farmer', _id: t.tripId }); });
    const millTrips = (state.millShipments || []).map(function (m) { return Object.assign({}, m, { _channel: 'mill', _id: m.shipmentTripId }); });
    const allShipments = farmerTrips.concat(millTrips);

    const filteredTrips = allShipments.filter(function (item) {
      if (channelFilter === 'farmer' && item._channel !== 'farmer') return false;
      if (channelFilter === 'mill' && item._channel !== 'mill') return false;
      if (queueFilter === 'open') return item.status === 'open';
      if (queueFilter === 'awarded') return item.status !== 'open';
      return true;
    });

    const sel = state.selectedLogisticsSelection;
    let selectedItem = null;
    if (sel && sel.channel === 'mill') {
      selectedItem = millTrips.find(function (m) { return m.shipmentTripId === sel.id; }) || null;
    } else if (sel && sel.channel === 'farmer') {
      selectedItem = farmerTrips.find(function (t) { return t.tripId === sel.id; }) || null;
    }
    if (!selectedItem) {
      selectedItem = filteredTrips[0] || allShipments[0] || null;
    }
    const isMillSelected = selectedItem && selectedItem._channel === 'mill';
    const selectedTrip = !isMillSelected ? selectedItem : null;
    const selectedMill = isMillSelected ? selectedItem : null;

    // Match pickup plot weather profile
    const plotProfile =
      window.MahaData.PLOT_LOCATIONS.find(function (p) {
        return p.id === (selectedTrip && selectedTrip.plotId) || p.district === (selectedTrip && selectedTrip.district);
      }) || window.MahaData.PLOT_LOCATIONS[0];

    const liveWeather = weatherByPlot.get(plotProfile.id);
    const weather = liveWeather || Object.assign({}, plotProfile.weather, { source: 'loading', cached: false });
    const fallbackMetrics = selectedTrip
      ? window.MahaData.routeMetricsFallback(selectedTrip.plotLat, selectedTrip.plotLng, selectedTrip.millLat, selectedTrip.millLng)
      : (selectedMill && selectedMill.originLat != null && selectedMill.destLat != null
        ? window.MahaData.routeMetricsFallback(selectedMill.originLat, selectedMill.originLng, selectedMill.destLat, selectedMill.destLng)
        : { roadKm: 28.4, transitMins: 78, formattedTime: '1h 18m', suggestedRatePerMt: 480 });
    const metrics = selectedItem ? Object.assign({}, fallbackMetrics, {
      roadKm: selectedItem.distanceKm || fallbackMetrics.roadKm,
      transitMins: selectedItem.transitMins || fallbackMetrics.transitMins,
      formattedTime: selectedItem.formattedTransit || fallbackMetrics.formattedTime,
      suggestedRatePerMt: selectedItem.suggestedRatePerMt || fallbackMetrics.suggestedRatePerMt,
      source: selectedItem.routeSource || 'offline'
    }) : fallbackMetrics;

    const suggestedTotalFare = selectedItem ? Math.round((selectedItem.quantityMt || 40) * metrics.suggestedRatePerMt) : 19200;
    const openTripCount = allShipments.filter(function (trip) { return trip.status === 'open'; }).length;
    const submittedQuotes = allShipments.reduce(function (total, trip) { return total + (trip.bids ? trip.bids.length : 0); }, 0);

    // Build Trip Marketplace Queue List (visually distinct Farmer vs Sugar Mill cards)
    const queueHtml = filteredTrips.length === 0
      ? '<div class="p-4 text-center text-xs text-base-content/70 border border-dashed border-base-300 rounded-xl">No shipments match the selected filter.</div>'
      : filteredTrips.map(function (item) {
      if (item._channel === 'mill') {
        const isSelected = selectedMill && item.shipmentTripId === selectedMill.shipmentTripId;
        const catLabel = item.destinationCategory === 'EXPORT_PORT' ? 'EXPORT PORT' : (item.destinationCategory || 'DESTINATION');
        const statusBadge =
          item.status === 'open'
            ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-warning/15 text-warning border border-warning/40">Open for Bids</span>'
            : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-info/15 text-info border border-info/40">' + escapeHtml(item.status) + '</span>';

        return (
          '<div onclick="window.LogisticsPortal.selectMillShipment(\'' + escapeHtml(item.shipmentTripId) + '\')" class="cursor-pointer p-4 rounded-xl border border-l-4 border-l-warning transition-all ' + (isSelected ? 'bg-warning/10 border-warning/50 ring-2 shadow-xs' : 'bg-base-100 hover:border-warning/40') + '">' +
          '  <div class="flex flex-wrap items-center justify-between gap-2 mb-1">' +
          '    <div class="flex items-center gap-1.5">' +
          '      <span class="badge badge-warning badge-xs font-bold">MILL → ' + escapeHtml(catLabel) + '</span>' +
          '      <span class="font-mono-num text-xs font-bold text-base-content">' + escapeHtml(item.shipmentTripId) + '</span>' +
          '    </div>' +
          statusBadge +
          '  </div>' +
          '  <div class="text-sm font-bold text-base-content">' + escapeHtml(item.millName || 'Sugar Mill') + ' — <span class="text-warning font-mono-num">' + escapeHtml(item.quantityMt) + ' MT (' + escapeHtml(item.cargoType) + ')</span></div>' +
          '  <div class="text-xs text-base-content/80 mt-1 space-y-0.5">' +
          '    <div><strong class="text-base-content">Origin (Mill):</strong> ' + escapeHtml(item.originAddress) + '</div>' +
          '    <div><strong class="text-base-content">Destination (' + escapeHtml(catLabel) + '):</strong> ' + escapeHtml(item.destinationAddress) + '</div>' +
          '  </div>' +
          '  <div class="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-base-300 text-[11px] font-mono-num text-base-content/80">' +
          '    <span>Pickup: <strong>' + escapeHtml(item.pickupDate) + '</strong>' + (item.pickupWindow ? ' (' + escapeHtml(item.pickupWindow) + ')' : '') + '</span>' +
          '    <span class="px-2 py-0.5 rounded bg-base-200 text-base-content font-semibold">' + (item.bids ? item.bids.length : 0) + ' Quote(s)</span>' +
          '  </div>' +
          '</div>'
        );
      }

      const t = item;
      const isSelected = selectedTrip && t.tripId === selectedTrip.tripId;
      const statusBadge =
        t.status === 'open'
          ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-primary/10 text-primary border border-primary/40">Open for Bids</span>'
          : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-warning/10 text-warning border border-warning/40">' + t.status + '</span>';

      return (
        '<div onclick="window.LogisticsPortal.selectTrip(\'' + t.tripId + '\')" class="cursor-pointer p-4 rounded-xl border border-l-4 border-l-success transition-all ' + (isSelected ? 'bg-success/10 border-success/50 ring-2 shadow-xs' : 'bg-base-100 hover:border-success/40') + '">' +
        '  <div class="flex flex-wrap items-center justify-between gap-2 mb-1">' +
        '    <div class="flex items-center gap-1.5">' +
        '      <span class="badge badge-success badge-xs font-bold">FARMLAND → MILL</span>' +
        '      <span class="font-mono-num text-xs font-bold text-base-content">' + t.tripId + ' • ' + t.district + '</span>' +
        '    </div>' +
        statusBadge +
        '  </div>' +
        '  <div class="text-sm font-bold text-base-content">' + t.farmerName + ' — <span class="text-primary font-mono-num">' + t.quantityMt + ' MT (' + t.quantityQuintals + ' Qtl)</span></div>' +
        '  <div class="text-xs text-base-content/80 mt-1 space-y-0.5">' +
        '    <div><strong class="text-base-content">Pickup Plot:</strong> ' + t.plotAddress + '</div>' +
        '    <div><strong class="text-base-content">Drop-off Mill:</strong> ' + t.targetMillName + '</div>' +
        '  </div>' +
        '  <div class="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-base-300 text-[11px] font-mono-num text-base-content/80">' +
      '    <span>Dist: <strong>' + t.distanceKm + ' km</strong> (' + escapeHtml(t.formattedTransit) + ') ' + sourceBadge(t.routeSource || (t.distanceKm ? 'osrm' : 'offline'), false, false, 'Route') + '</span>' +
        '    <span>Harvest: <strong>' + t.harvestDate + '</strong></span>' +
        (t.harvestedAt ? '<span class="badge ' + (t.urgency === 'CRITICAL' ? 'badge-error' : t.urgency === 'WARN' ? 'badge-warning' : 'badge-success') + '">Crush SLA: ' + Number(t.hoursLeft || 0).toFixed(1) + ' h · ' + escapeHtml(t.urgency || 'OK') + '</span><small class="basis-full">' + escapeHtml(t.assumptionText || ('Estimate, based on ' + window.AppStore.getPricingPolicy().polLossUnitsPerDay + '% loss per 24h')) + '</small>' : '<span class="text-base-content/70">Cut time not recorded</span>') +
        '    <span class="px-2 py-0.5 rounded bg-base-200 text-base-content font-semibold">' + t.bids.length + ' Quote(s)</span>' +
        '  </div>' +
        '</div>'
      );
    }).join('');

    // Build 4-Day Forecast Cards
    const forecastHtml = weather.source === 'unavailable'
      ? '<p class="col-span-full text-sm text-base-content/80">Weather forecast unavailable.</p>'
      : weather.forecast.map(function (f) {
      const isRainy = f.rainMm >= 5.0;
      return (
        '<div class="p-3 rounded-xl border ' + (isRainy ? 'bg-error/10 border-error/40' : 'bg-base-200 border-base-300') + ' flex flex-col justify-between">' +
        '  <div class="flex items-center justify-between">' +
        '    <span class="text-xs font-bold text-base-content">' + escapeHtml(f.day) + '</span>' +
        renderWeatherIcon(f.icon) +
        '  </div>' +
        '  <div class="mt-2 flex items-baseline justify-between font-mono-num">' +
        '    <span class="text-base font-extrabold text-base-content">' + f.highC + '°C <span class="text-xs font-normal text-base-content/80">/ ' + f.lowC + '°C</span></span>' +
        '    <span class="text-xs font-semibold ' + (isRainy ? 'text-error' : 'text-info') + '">' + f.rainMm.toFixed(1) + ' mm</span>' +
        '  </div>' +
        '  <div class="mt-2 pt-1.5 border-t border-base-300 flex items-center justify-between text-[11px]">' +
        '    <span class="text-base-content/80">Soil:</span>' +
        '    <span class="font-semibold ' + (isRainy ? 'text-error' : 'text-primary') + '">' + escapeHtml(f.fieldState) + '</span>' +
        '  </div>' +
        '</div>'
      );
    }).join('');

    container.innerHTML =
      '<div class="logistics-dashboard min-h-screen bg-base-200 text-base-content flex flex-col">' +
      window.AppUI.renderPortalHeader('logistics', user) +
      '  <main class="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">' +
      '    <div class="stats grid grid-cols-2 xl:grid-cols-4 gap-4 w-full logistics-summary">' +
      '      <article class="stat bg-base-100 border border-base-300"><span class="eyebrow">Open pickup requests</span><strong>' + openTripCount + '</strong><small>available to bid on</small></article>' +
      '      <article class="stat bg-base-100 border border-base-300"><span class="eyebrow">Quotes received</span><strong>' + submittedQuotes + '</strong><small>across listed trips</small></article>' +
      '      <article class="stat bg-base-100 border border-base-300"><span class="eyebrow">Selected route</span><strong>' + metrics.roadKm + ' km</strong><small>estimated travel ' + metrics.formattedTime + '</small></article>' +
      '      <article class="stat bg-base-100 border border-base-300"><span class="eyebrow">Pickup district</span><strong>' + plotProfile.district + '</strong><small>' + plotProfile.soilType + '</small></article>' +
      '    </div>' +
      '    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">' +
      '      <!-- Left 5 Cols: Trip Marketplace & Request Queue -->' +
      '      <div class="logistics-trip-panel lg:col-span-5 bg-base-100 rounded-2xl border border-base-300 shadow-xs overflow-hidden flex flex-col">' +
      '        <div class="px-5 py-4 bg-gradient-to-r from-accent/20 via-base-200 to-primary/20 text-base-content">' +
      '          <div class="flex flex-wrap items-center justify-between gap-2">' +
      '            <div>' +
      '              <span class="text-[11px] font-mono-num uppercase tracking-wider text-warning font-bold">1. Trip Marketplace &amp; Request Queue</span>' +
      '              <h2 class="text-base sm:text-lg font-bold mt-0.5">Farmland &amp; Mill Outbound Shipments</h2>' +
      '            </div>' +
      '            <div class="flex flex-wrap items-center gap-1 text-xs">' +
      '              <button type="button" onclick="window.LogisticsPortal.setChannelFilter(\'all\')" class="px-2 py-1 rounded-lg font-medium transition ' + (channelFilter === 'all' ? 'bg-primary text-primary-content font-bold' : 'bg-base-300 text-base-content/80') + '">All (' + allShipments.length + ')</button>' +
      '              <button type="button" onclick="window.LogisticsPortal.setChannelFilter(\'farmer\')" class="px-2 py-1 rounded-lg font-medium transition ' + (channelFilter === 'farmer' ? 'bg-success text-success-content font-bold' : 'bg-base-300 text-base-content/80') + '">Farmland → Mill (' + farmerTrips.length + ')</button>' +
      '              <button type="button" onclick="window.LogisticsPortal.setChannelFilter(\'mill\')" class="px-2 py-1 rounded-lg font-medium transition ' + (channelFilter === 'mill' ? 'bg-warning text-warning-content font-bold' : 'bg-base-300 text-base-content/80') + '">Mill → Market/Port (' + millTrips.length + ')</button>' +
      '              <span class="mx-1 opacity-40">|</span>' +
      '              <button type="button" onclick="window.LogisticsPortal.setQueueFilter(\'all\')" class="px-2 py-1 rounded-lg font-medium transition ' + (queueFilter === 'all' ? 'bg-warning/20 text-base-content font-bold' : 'bg-base-300 text-base-content/80 hover:bg-base-300') + '">All</button>' +
      '              <button type="button" onclick="window.LogisticsPortal.setQueueFilter(\'open\')" class="px-2 py-1 rounded-lg font-medium transition ' + (queueFilter === 'open' ? 'bg-warning/20 text-base-content font-bold' : 'bg-base-300 text-base-content/80 hover:bg-base-300') + '">Open</button>' +
      '              <button type="button" onclick="window.LogisticsPortal.setQueueFilter(\'awarded\')" class="px-2 py-1 rounded-lg font-medium transition ' + (queueFilter === 'awarded' ? 'bg-warning/20 text-base-content font-bold' : 'bg-base-300 text-base-content/80 hover:bg-base-300') + '">Awarded</button>' +
      '            </div>' +
      '          </div>' +
      '        </div>' +
      '        <div class="logistics-trip-list p-4 space-y-3 table-scroll">' +
      queueHtml +
      '        </div>' +
      '      </div>' +
      '      <!-- Right 7 Cols: Interactive Route Map + Dynamic Fare Bidding + Pickup Weather Forecast -->' +
      '      <div class="lg:col-span-7 space-y-6">' +
      '        <!-- Interactive Route Map for Selected Trip -->' +
      '        <div class="bg-base-100 rounded-2xl border border-base-300 shadow-xs p-5">' +
      '          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">' +
      '            <div>' +
      '              <span class="text-[11px] font-mono-num uppercase tracking-wider ' + (isMillSelected ? 'text-warning' : 'text-success') + ' font-bold">Selected Journey Route Telemetry • ' + (selectedItem ? escapeHtml(selectedItem._id) : 'None') + '</span>' +
      '              <h3 class="text-base sm:text-lg font-bold text-base-content">' +
      (selectedTrip ? escapeHtml(selectedTrip.plotAddress.split(',')[0]) + ' → ' + escapeHtml(selectedTrip.targetMillName) : (selectedMill ? escapeHtml(selectedMill.originAddress) + ' → ' + escapeHtml(selectedMill.destinationAddress) : 'Route Corridor')) +
      '</h3>' +
      '            </div>' +
      '            <span class="px-2.5 py-1 rounded-full text-xs font-mono-num font-bold ' + (isMillSelected ? 'bg-warning/10 text-warning border border-warning/40' : 'bg-success/10 text-success border border-success/40') + '">' +
      (selectedTrip ? selectedTrip.quantityMt + ' MT (' + escapeHtml(selectedTrip.caneVariety) + ')' : (selectedMill ? selectedMill.quantityMt + ' MT (' + escapeHtml(selectedMill.cargoType) + ')' : '')) +
      '</span>' +
      '          </div>' +
      '          <div id="logistics-interactive-map" class="w-full"></div>' +
      '        </div>' +
      '        <!-- 2. Dynamic Fare Bidding Form -->' +
      '        <div class="bg-base-100 rounded-2xl border border-base-300 shadow-xs overflow-hidden">' +
      '          <div class="px-5 py-3.5 bg-neutral text-neutral-content flex flex-wrap items-center justify-between gap-2">' +
      '            <div>' +
      '              <span class="text-[11px] font-mono-num uppercase tracking-wider text-neutral-content font-bold">2. Dynamic Fare Bidding Engine</span>' +
      '              <h3 class="text-sm sm:text-base font-bold">Submit Transporter Freight Quote for ' + (selectedItem ? escapeHtml(selectedItem._id) : '') + '</h3>' +
      '            </div>' +
      '            <span class="text-xs font-mono-num text-neutral-content/85">Suggested Benchmark: <strong class="text-neutral-content">₹' + metrics.suggestedRatePerMt + '/MT (₹' + suggestedTotalFare.toLocaleString('en-IN') + ')</strong></span>' +
      '          </div>' +
      '          <form onsubmit="window.LogisticsPortal.handleBidSubmit(event, \'' + (selectedItem ? escapeHtml(selectedItem._id) : '') + '\', \'' + (isMillSelected ? 'mill' : 'farmer') + '\')" class="p-5 space-y-4 text-xs sm:text-sm">' +
      '            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">' +
      '              <div>' +
      '                <label class="block text-xs font-semibold text-base-content/80 mb-1">Proposed Rate per Ton (₹/MT) *</label>' +
      '                <input type="number" step="any" min="1" id="logistics-bid-rate" value="' + metrics.suggestedRatePerMt + '" oninput="window.LogisticsPortal.syncBidRate(\'rate\', ' + (selectedItem ? selectedItem.quantityMt : 40) + ')" required class="w-full px-3 py-2 rounded-lg border border-base-300 font-mono-num font-bold text-base-content focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '              </div>' +
      '              <div>' +
      '                <label class="block text-xs font-semibold text-base-content/80 mb-1">Proposed Total Journey Fare (₹) *</label>' +
      '                <input type="number" step="any" min="1" max="100000000" id="logistics-bid-total" value="' + suggestedTotalFare + '" oninput="window.LogisticsPortal.syncBidRate(\'total\', ' + (selectedItem ? selectedItem.quantityMt : 40) + ')" required class="w-full px-3 py-2 rounded-lg border border-primary/40 bg-primary/10 font-mono-num font-extrabold text-primary focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '              </div>' +
      '              <div>' +
      '                <label class="block text-xs font-semibold text-base-content/80 mb-1">Pickup Staging ETA (Hours) *</label>' +
      '                <input type="number" step="any" min="0.1" max="720" id="logistics-bid-eta" value="2.0" required class="w-full px-3 py-2 rounded-lg border border-base-300 font-mono-num focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '              </div>' +
      '            </div>' +
      '            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">' +
      '              <div>' +
      '                <label class="block text-xs font-semibold text-base-content/80 mb-1">Assigned Fleet Type</label>' +
      '                <select id="logistics-bid-vehtype" class="w-full px-3 py-2 rounded-lg border border-base-300 bg-base-100 focus:ring-2 focus:border-base-300 focus:outline-none">' +
      '                  <option value="2x Heavy Cane Trucks (25 MT each)">2x Heavy Cane Trucks (25 MT)</option>' +
      '                  <option value="3x Tractor Double-Trolley (16 MT)">3x Tractor Double-Trolley (Soft Soil)</option>' +
      '                  <option value="Multi-Axle Cane Carrier (35 MT)">Multi-Axle Bulk Carrier (35 MT)</option>' +
      '                </select>' +
      '              </div>' +
      '              <div>' +
      '                <label class="block text-xs font-semibold text-base-content/80 mb-1">Lead Vehicle Reg No.</label>' +
      '                <input type="text" id="logistics-bid-vehreg" list="logistics-saved-vehicles" value="' + (user.vehicleNumber || '') + '" class="w-full px-3 py-2 rounded-lg border border-base-300 font-mono-num focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '                <datalist id="logistics-saved-vehicles">' + (state.savedVehicles || []).map(v => '<option value="' + escapeHtml(v.regNo) + '">' + escapeHtml(v.type) + '</option>').join('') + '</datalist>' +
      '              </div>' +
      '              <div>' +
      '                <label class="block text-xs font-semibold text-base-content/80 mb-1">Carrier Dispatch Notes</label>' +
      '                <input type="text" id="logistics-bid-notes" value="" placeholder="Optional carrier dispatch notes" class="w-full px-3 py-2 rounded-lg border border-base-300 focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '              </div>' +
      '            </div>' +
      '            <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-base-300">' +
      '              <span class="text-xs text-base-content/80">Quote automatically syncs to <strong>' + (isMillSelected ? escapeHtml(selectedMill.millName || 'Sugar Mill') + '\'s Shipments Portal' : (selectedTrip ? escapeHtml(selectedTrip.farmerName) : 'Farmer') + '\'s Bidding Dashboard') + '</strong>.</span>' +
      '              <div class="flex items-center gap-2">' +
      (selectedMill && selectedMill.status === 'awarded'
        ? '<button type="button" onclick="window.LogisticsPortal.markMillInTransit(\'' + escapeHtml(selectedMill.shipmentTripId) + '\')" class="px-4 py-2 rounded-xl text-xs font-bold bg-primary text-primary-content">Mark In Transit</button>'
        : '') +
      (function () {
        const existingBid = selectedItem && selectedItem.bids && selectedItem.bids.length > 0 ? selectedItem.bids[0] : null;
        if (!selectedItem) {
          return '<button type="submit" disabled class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold opacity-50 bg-base-300">Select a shipment first</button>';
        }
        if (existingBid) {
          return '<span class="badge badge-success px-3 py-2 text-xs font-bold">Bid Already Submitted (₹' + Number(existingBid.proposedFareInr || 0).toLocaleString('en-IN') + ')</span>';
        }
        if (selectedItem.status !== 'open') {
          return '<span class="badge badge-ghost px-3 py-2 text-xs font-bold">Bidding Closed (' + escapeHtml(selectedItem.status) + ')</span>';
        }
        return '<button type="submit" class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-base-content bg-warning/20 hover:bg-warning/10 transition shadow-sm">Submit Competitive Bid for ' + escapeHtml(selectedItem._id) + ' →</button>';
      })() +
      '              </div>' +
      '            </div>' +
      '          </form>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <!-- 3. Weather Integration & 4-Day Field Trafficability Forecast Widget -->' +
      '    <div class="bg-base-100 rounded-2xl border border-base-300 shadow-xs overflow-hidden">' +
      '      <div class="px-5 py-4 bg-gradient-to-r from-primary/20 via-base-200 to-primary/20 flex flex-wrap items-center justify-between gap-3 text-base-content">' +
      '        <div>' +
      '          <span class="text-[11px] font-mono-num uppercase tracking-wider text-info font-bold">3. Pickup Plot Weather Integration &amp; 4-Day Field Forecast</span>' +
      '          <h3 class="text-base sm:text-lg font-bold mt-0.5">Agro-Meteorological &amp; Black-Soil Trafficability Telemetry — ' + plotProfile.district + ' (' + plotProfile.soilType + ')</h3>' +
      '        </div>' +
      '        <span class="flex items-center gap-2"><span class="px-3 py-1 rounded-full text-xs font-bold bg-primary text-primary-content border border-primary/40">' + escapeHtml(weather.source === 'unavailable' ? 'Unavailable' : weather.soilStatus) + '</span>' + sourceBadge(weather.source, weather.stale, !liveWeather, 'Weather') + '</span>' +
      '      </div>' +
      '      <div class="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">' +
      '        <!-- Current Pickup Conditions Card (4 cols) -->' +
      '        <div class="lg:col-span-4 p-4 rounded-xl bg-neutral text-neutral-content flex flex-col justify-between space-y-3">' +
      '          <div class="flex items-start justify-between">' +
      '            <div>' +
      '              <span class="text-xs text-neutral-content/85 font-semibold uppercase">Current Pickup Weather</span>' +
      '              <div class="text-3xl font-extrabold font-mono-num mt-0.5">' + (weather.source === 'unavailable' ? 'Unavailable' : weather.currentTempC + '°C') + '</div>' +
      '              <div class="text-xs text-neutral-content/85 mt-0.5">' + escapeHtml(weather.condition) + '</div>' +
      '            </div>' +
      '            <div class="px-2.5 py-1 rounded bg-base-300 text-xs font-mono-num text-base-content border border-base-300">' +
      '              Rain Prob: <strong>' + (weather.source === 'unavailable' ? 'Unavailable' : weather.rainProbPct + '%') + '</strong>' +
      '            </div>' +
      '          </div>' +
      '          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-base-300 text-xs">' +
      '            <div><span class="text-neutral-content/80">Humidity:</span> <strong class="font-mono-num">' + (weather.source === 'unavailable' ? 'Unavailable' : weather.humidityPct + '%') + '</strong></div>' +
      '            <div><span class="text-neutral-content/80">Wind Speed:</span> <strong class="font-mono-num">' + (weather.source === 'unavailable' ? 'Unavailable' : weather.windKmh + ' km/h') + '</strong></div>' +
      '          </div>' +
      '          <div class="p-2.5 rounded-lg bg-base-300 border border-warning/40 text-xs text-base-content leading-relaxed">' +
      '            <strong>Dispatch Advisory:</strong> ' + escapeHtml(weather.advisory) +
      '          </div>' +
      '          <p class="text-xs opacity-70 mt-3">Weather data by OpenWeather</p>' +
      '        </div>' +
      '        <!-- 4-Day Forecast Grid (8 cols) -->' +
      '        <div class="lg:col-span-8">' +
      '          <div class="text-xs font-bold uppercase tracking-wider text-base-content/80 mb-2.5">4-Day Pickup Plot Forecast (Plan Around Heavy Rain &amp; Muddy Vertisol Conditions)</div>' +
      '          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">' +
      forecastHtml +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </main>' +
      '</div>';

    if (state.apiError) { const notice = document.createElement('div'); notice.className = 'alert alert-error mb-4'; notice.textContent = state.apiError; container.prepend(notice); }
    if (selectedTrip) {
      window.MapEngine.renderCorridorMap('logistics-interactive-map', {
        plotLat: selectedTrip.plotLat,
        plotLng: selectedTrip.plotLng,
        millLat: selectedTrip.millLat,
        millLng: selectedTrip.millLng,
        plotLabel: selectedTrip.plotAddress.split(',')[0],
        millLabel: selectedTrip.targetMillName.split(',')[0],
        highwayCorridor: selectedTrip.highwayCorridor
      });
    } else if (selectedMill && selectedMill.originLat != null && selectedMill.originLng != null && selectedMill.destLat != null && selectedMill.destLng != null) {
      window.MapEngine.renderCorridorMap('logistics-interactive-map', {
        plotLat: selectedMill.originLat,
        plotLng: selectedMill.originLng,
        millLat: selectedMill.destLat,
        millLng: selectedMill.destLng,
        plotLabel: selectedMill.originAddress.split(',')[0],
        millLabel: selectedMill.destinationAddress.split(',')[0]
      });
    }

    if (!weatherByPlot.has(plotProfile.id)) loadWeather(plotProfile, container, true);
    if (!weatherRefreshTimer) weatherRefreshTimer = setInterval(function () {
      const currentState = window.AppStore.getState();
      const currentTrip = currentState.trips.find(function (trip) { return trip.tripId === currentState.selectedLogisticsTripId; });
      const currentPlot = window.MahaData.PLOT_LOCATIONS.find(function (plot) {
        return plot.id === (currentTrip && currentTrip.plotId) || plot.district === (currentTrip && currentTrip.district);
      }) || window.MahaData.PLOT_LOCATIONS[0];
      loadWeather(currentPlot, document.getElementById('app-root'), true);
    }, 30 * 60 * 1000);
  }

  return {
    render: render,
    setQueueFilter: setQueueFilter,
    setChannelFilter: setChannelFilter,
    selectTrip: selectTrip,
    selectMillShipment: selectMillShipment,
    markMillInTransit: markMillInTransit,
    syncBidRate: syncBidRate,
    handleBidSubmit: handleBidSubmit
  };
})();
