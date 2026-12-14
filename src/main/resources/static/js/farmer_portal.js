/**
 * ============================================================================
 * MahaCane Tracker — Farmer Portal
 * File: src/components/farmer_portal.js
 * Features:
 *   1. Plot & Crop Registration (Maharashtra GPS coordinates, MT/Quintal sync,
 *      target sugar mill selection, harvest scheduling)
 *   2. Freshness & Inversion Protection Gauge (Cut-to-crush SLA < 12 hrs)
 *   3. Interactive Map Integration (GIS plot -> mill, road km & transit time)
 *   4. Transporter Bidding Dashboard (side-by-side quotes, fair haulage rates)
 *   5. Digital Todchi Parchi (Cutting Permit / Gate Pass) Generator
 *   6. Itemized Farmer FRP Payout Slip (gross, tare, net, CCS recovery bonus, NEFT)
 *   7. Simulated SMS / WhatsApp Dispatch Alert
 * ============================================================================
 */

window.FarmerPortal = (function () {
  let bidSortBy = 'fare_asc'; // 'fare_asc' | 'eta_asc' | 'rating_desc'
  let isSubmittingTrip = false;
  let awardingBidId = null;
  function escapeHtml(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  function handlePresetPlotChange(plotId) {
    const saved = (window.AppStore.getState().savedPlots || []).find(p => p.id === plotId);
    if (saved) {
      const addrEl = document.getElementById('farmer-plot-address'), latEl = document.getElementById('farmer-plot-lat'), lngEl = document.getElementById('farmer-plot-lng'), distEl = document.getElementById('farmer-plot-district');
      if(addrEl)addrEl.value=saved.address; if(latEl)latEl.value=saved.lat; if(lngEl)lngEl.value=saved.lng; if(distEl)distEl.value=saved.district; updateLivePreviewRoute(); return;
    }
    const plot = window.MahaData.PLOT_LOCATIONS.find(function (p) {
      return p.id === plotId;
    });
    if (!plot) return;
    const addrEl = document.getElementById('farmer-plot-address');
    const latEl = document.getElementById('farmer-plot-lat');
    const lngEl = document.getElementById('farmer-plot-lng');
    const distEl = document.getElementById('farmer-plot-district');
    if (addrEl) addrEl.value = plot.label;
    if (latEl) latEl.value = plot.lat;
    if (lngEl) lngEl.value = plot.lng;
    if (distEl) distEl.value = plot.district;
    updateLivePreviewRoute();
  }

  function syncWeightUnits(sourceUnit) {
    const mtEl = document.getElementById('farmer-qty-mt');
    const qtlEl = document.getElementById('farmer-qty-qtl');
    if (!mtEl || !qtlEl) return;
    if (sourceUnit === 'mt') {
      const mt = parseFloat(mtEl.value) || 0;
      qtlEl.value = (mt * 10).toFixed(1);
    } else {
      const qtl = parseFloat(qtlEl.value) || 0;
      mtEl.value = (qtl / 10).toFixed(2);
    }
    updateLivePreviewRoute();
  }

  function renderRouteSummary(metrics, qtyMt) {
    const summaryEl = document.getElementById('farmer-live-calc-strip');
    if (!summaryEl) return;
    if (metrics.source === 'unavailable') {
      summaryEl.innerHTML = '<div class="alert alert-warning">Route unavailable. Configure the routing provider to calculate distance and travel time.</div>';
      return;
    }
    const estTotalFreight = Math.round(qtyMt * metrics.suggestedRatePerMt);
    summaryEl.innerHTML =
      '<div class="grid grid-cols-3 gap-2 text-center">' +
      '  <div class="p-2 rounded-lg bg-primary/10 border border-primary/40">' +
      '    <span class="text-[11px] text-primary block">Road distance</span>' +
      '    <span class="text-sm font-bold font-mono-num text-primary">' + metrics.roadKm + ' km</span>' +
      '  </div>' +
      '  <div class="p-2 rounded-lg bg-warning/10 border border-warning/40">' +
      '    <span class="text-[11px] text-warning block">Estimated travel time</span>' +
      '    <span class="text-sm font-bold font-mono-num text-warning">' + metrics.formattedTime + '</span>' +
      '  </div>' +
      '  <div class="p-2 rounded-lg bg-info/10 border border-info/40">' +
      '    <span class="text-[11px] text-info block">Estimated freight</span>' +
      '    <span class="text-sm font-bold font-mono-num text-info">₹' + estTotalFreight.toLocaleString('en-IN') + '</span>' +
      '  </div>' +
      '</div><div class="mt-2 text-right">' + (metrics.source === 'loading'
        ? '<span class="badge badge-ghost">Fetching route…</span>'
        : metrics.source === 'offline'
        ? '<span class="badge badge-warning">Offline / cached</span>'
        : metrics.source === 'ors' || metrics.source === 'osrm' ? '<span class="badge badge-success">Live route</span>'
        : '<span class="badge badge-ghost">Estimated route</span>') + '</div>';
  }

  function updateLivePreviewRoute() {
    const latEl = document.getElementById('farmer-plot-lat');
    const lngEl = document.getElementById('farmer-plot-lng');
    const millEl = document.getElementById('farmer-target-mill');
    const qtyEl = document.getElementById('farmer-qty-mt');
    const addrEl = document.getElementById('farmer-plot-address');

    if (!latEl || !lngEl || !millEl) return;
    const plotLat = parseFloat(latEl.value) || 16.6912;
    const plotLng = parseFloat(lngEl.value) || 74.2448;
    const coordinateStatus = document.getElementById('farmer-location-status');
    if (coordinateStatus) {
      const outside = plotLat < 15.6 || plotLat > 22.1 || plotLng < 72.6 || plotLng > 80.9;
      coordinateStatus.textContent = outside ? 'These coordinates are outside the approximate Maharashtra region. You can still continue.' : 'Use your device location or click the map to place the plot marker.';
      coordinateStatus.className = outside ? 'form-help text-warning' : 'form-help';
    }
    const mill = window.MahaData.SUGAR_MILLS.find(function (m) {
      return m.millId === millEl.value;
    }) || window.MahaData.SUGAR_MILLS[0];
    const qtyMt = parseFloat(qtyEl ? qtyEl.value : 40) || 40;

    const metrics = window.MapEngine.renderCorridorMap('farmer-interactive-map', {
      plotLat: plotLat,
      plotLng: plotLng,
      millLat: mill.lat,
      millLng: mill.lng,
      plotLabel: addrEl ? addrEl.value.split(',')[0] : 'Farmer Plot',
      millLabel: mill.shortName,
      highwayCorridor: mill.corridor,
      enablePlotPlacement: true,
      onPlotSelect: function (point) {
        latEl.value = point.lat.toFixed(4);
        lngEl.value = point.lng.toFixed(4);
        updateLivePreviewRoute();
      },
      onMetrics: function (updated) { renderRouteSummary(updated, qtyMt); }
    });
    if (metrics) renderRouteSummary(metrics, qtyMt);
  }

  function useCurrentLocation() {
    const status = document.getElementById('farmer-location-status');
    if (!navigator.geolocation) { if (status) status.textContent = 'This browser does not provide location access.'; return; }
    if (!window.isSecureContext && !['localhost', '127.0.0.1'].includes(location.hostname)) { if (status) status.textContent = 'Location access requires HTTPS or localhost.'; return; }
    if (status) status.textContent = 'Waiting for location permission…';
    navigator.geolocation.getCurrentPosition(position => {
      document.getElementById('farmer-plot-lat').value = position.coords.latitude.toFixed(4);
      document.getElementById('farmer-plot-lng').value = position.coords.longitude.toFixed(4);
      updateLivePreviewRoute();
    }, error => {
      if (status) status.textContent = error.code === error.PERMISSION_DENIED ? 'Location permission was denied.' : error.code === error.TIMEOUT ? 'Location request timed out. Try again or enter coordinates manually.' : 'Location is unavailable. Enter coordinates manually.';
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  }

  async function handleRegisterTripSubmit(event) {
    if (event) event.preventDefault();
    if (isSubmittingTrip) return;
    isSubmittingTrip = true;

    const form = event && event.target ? event.target : null;
    const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    const prevBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Submitting…'; }

    const plotId = document.getElementById('farmer-plot-preset').value;
    const plotAddress = document.getElementById('farmer-plot-address').value;
    const district = document.getElementById('farmer-plot-district').value;
    const plotLat = document.getElementById('farmer-plot-lat').value;
    const plotLng = document.getElementById('farmer-plot-lng').value;
    const quantityMt = document.getElementById('farmer-qty-mt').value;
    const caneVariety = document.getElementById('farmer-cane-variety').value;
    const cropType = document.getElementById('farmer-crop-type').value;
    const targetMillId = document.getElementById('farmer-target-mill').value;
    const harvestDate = document.getElementById('farmer-harvest-date').value;
    const harvestWindow = document.getElementById('farmer-harvest-window').value;

    try {
      const newTrip = await window.AppStore.addTransportTrip({
        plotId: plotId,
        plotAddress: plotAddress,
        district: district,
        plotLat: plotLat,
        plotLng: plotLng,
        quantityMt: quantityMt,
        caneVariety: caneVariety,
        cropType: cropType,
        targetMillId: targetMillId,
        harvestDate: harvestDate,
        harvestWindow: harvestWindow
      });

      if (newTrip && window.AppUI) {
        if (form) form.reset();
        window.AppUI.showToast(
          'Trip Submitted (' + newTrip.tripId + ')',
          newTrip.quantityMt + ' MT (' + newTrip.quantityQuintals + ' Qtl) broadcast to Maharashtra Logistics Marketplace.',
          'emerald'
        );
      } else if (window.AppUI) {
        window.AppUI.showToast(
          'Trip Not Submitted',
          window.AppStore.getState().apiError || 'Please check your trip details and try again.',
          'rose'
        );
      }
    } finally {
      isSubmittingTrip = false;
      if (submitBtn && document.body.contains(submitBtn)) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = prevBtnHtml;
      }
    }
  }

  function handleSelectTrip(tripId) {
    window.AppStore.selectFarmerTripForMap(tripId);
  }

  async function markHarvestStarted(tripId) {
    const result = await window.AppStore.markHarvestStarted(tripId);
    if (result) render(document.getElementById('app-root') || document.getElementById('farmer-portal-root'));
  }

  function setBidSort(sortKey) {
    bidSortBy = sortKey;
    const container = document.getElementById('app-root') || document.getElementById('farmer-portal-root');
    if (container) render(container);
  }

  async function handleAwardBid(tripId, bidId) {
    if (awardingBidId === bidId) return;
    awardingBidId = bidId;
    try {
      const winningBid = await window.AppStore.awardTripBid(tripId, bidId);
      if (winningBid && window.AppUI) {
        window.AppUI.showToast(
          'Transport contract awarded!',
          winningBid.transporterName + ' confirmed at ₹' + winningBid.proposedFareInr.toLocaleString('en-IN') + '. Todchi Parchi generated.',
          'emerald'
        );
        openTodchiParchiModal(tripId);
      } else if (window.AppUI) {
        window.AppUI.showToast(
          'Award Failed',
          window.AppStore.getState().apiError || 'Unable to accept quote.',
          'rose'
        );
      }
    } finally {
      awardingBidId = null;
    }
  }

  // MODAL 1: DIGITAL TODCHI PARCHI (CUTTING PERMIT / GATE PASS)
  function openTodchiParchiModal(tripId) {
    const state = window.AppStore.getState();
    const trip = state.trips.find(function (t) { return t.tripId === tripId; }) || state.trips[0];
    const winningBid = trip ? trip.bids.find(function (b) { return b.status === 'accepted'; }) || trip.bids[0] : null;

    let modal = document.getElementById('todchi-parchi-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'todchi-parchi-modal';
      modal.className = 'fixed inset-0 z-50 bg-neutral text-neutral-content backdrop-blur-xs flex items-center justify-center p-4';
      document.body.appendChild(modal);
    }

    const permitNo = trip ? (trip.gatePassCode || '—') : '—';
    const farmerName = trip ? trip.farmerName : '—';
    const plotAddr = trip ? trip.plotAddress : '—';
    const variety = trip ? trip.caneVariety : '—';
    const qtyMt = trip ? trip.quantityMt : 0;
    const qtyQtl = trip ? (trip.quantityQuintals || qtyMt * 10) : 0;
    const millName = trip ? trip.targetMillName : '—';
    const transporter = winningBid ? winningBid.transporterName : '—';
    const vehReg = winningBid ? winningBid.vehicleRegNo : '—';
    const fare = winningBid ? winningBid.proposedFareInr : 0;

    modal.innerHTML =
      '<div class="bg-base-100 rounded-2xl border-2 border-primary/40 shadow-2xl max-w-xl w-full p-6 text-base-content flex flex-col gap-4 animate-in fade-in">' +
      '  <!-- Parchi Header -->' +
      '  <div class="border-b-2 border-dashed border-base-300 pb-3 flex justify-between items-start">' +
      '    <div>' +
      '      <span class="text-[10px] font-mono-num font-bold uppercase tracking-wider text-primary block">Government of Maharashtra • Sugar Commissionerate</span>' +
      '      <h3 class="text-lg font-extrabold text-base-content mt-0.5">Digital Harvest and Transport Pass</h3>' +
      '      <p class="text-xs text-base-content/80">MahaCane Tracker Digital Harvest Pass &amp; Mill Gate Transit Permit</p>' +
      '    </div>' +
      '    <div class="text-right">' +
      '      <span class="px-2.5 py-1 rounded bg-primary/10 text-primary border border-primary/40 text-xs font-bold font-mono-num">CONFIRMED</span>' +
      '      <div class="text-[11px] font-mono-num text-base-content/80 mt-1">' + permitNo + '</div>' +
      '    </div>' +
      '  </div>' +
      '  <!-- Parchi Body Grid -->' +
      '  <div class="grid grid-cols-2 gap-3 text-xs bg-base-200 p-4 rounded-xl border border-base-300">' +
      '    <div><span class="text-base-content/80 block">Farmer:</span><strong class="text-base-content text-sm">' + farmerName + '</strong></div>' +
      '    <div><span class="text-base-content/80 block">Plot and taluka:</span><strong class="text-base-content">' + plotAddr.split(',')[0] + '</strong></div>' +
      '    <div><span class="text-base-content/80 block">Cane variety:</span><strong class="text-primary font-bold">' + variety + '</strong></div>' +
      '    <div><span class="text-base-content/80 block">Quantity:</span><strong class="text-base-content font-mono-num">' + qtyMt + ' MT (' + qtyQtl + ' Qtl)</strong></div>' +
      '    <div class="col-span-2 pt-2 border-t border-base-300"><span class="text-base-content/80 block">Destination mill:</span><strong class="text-base-content">' + millName + '</strong></div>' +
      '    <div class="col-span-2 pt-2 border-t border-base-300 flex justify-between">' +
      '      <div><span class="text-base-content/80 block">Transporter:</span><strong class="text-base-content">' + transporter + '</strong></div>' +
      '      <div class="text-right"><span class="text-base-content/80 block">Vehicle:</span><strong class="font-mono-num text-base-content">' + vehReg + '</strong></div>' +
      '    </div>' +
      '    <div class="col-span-2 bg-primary/10 p-2.5 rounded-lg border border-primary/40 flex justify-between items-center">' +
      '      <div><span class="text-primary font-semibold block text-[11px]">Transport fare:</span><strong class="text-base font-bold font-mono-num text-primary">₹' + fare.toLocaleString('en-IN') + '</strong></div>' +
      '      <div class="text-right"><span class="text-primary font-semibold block text-[11px]">Harvest-to-crush target:</span><strong class="text-primary">Under 12 hours</strong></div>' +
      '    </div>' +
      '  </div>' +
      '  <!-- Actions -->' +
      '  <div class="flex justify-between items-center pt-2">' +
      '    <button type="button" onclick="window.print()" class="btn btn-neutral btn-sm">Print pass</button>' +
      '    <div class="flex gap-2">' +
      '      <button type="button" onclick="window.FarmerPortal.openSmsModal(\'' + (trip ? trip.tripId : '') + '\')" class="btn btn-outline btn-sm">SMS Alert</button>' +
      '      <button type="button" onclick="window.FarmerPortal.closeTodchiParchiModal()" class="px-4 py-2 rounded-lg bg-base-200 hover:bg-base-200 text-base-content/80 font-bold text-xs border border-base-300">Close</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';
    modal.classList.remove('hidden');
  }

  function closeTodchiParchiModal() {
    const modal = document.getElementById('todchi-parchi-modal');
    if (modal) modal.classList.add('hidden');
  }

  // MODAL 2: ITEMISED FRP SETTLEMENT BREAKDOWN SLIP
  function openFrpReceiptModal(tripId) {
    let modal = document.getElementById('frp-receipt-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'frp-receipt-modal';
      modal.className = 'fixed inset-0 z-50 bg-neutral text-neutral-content backdrop-blur-xs flex items-center justify-center p-4';
      document.body.appendChild(modal);
    }

    const state = window.AppStore.getState();
    const trip = (state.trips || []).find(row => String(row.tripId) === String(tripId));
    const batch = (state.weighbridgeBatches || []).find(row => String(row.tripId) === String(tripId)) || (trip && trip.settlement);
    const season = window.AppStore.getSeasonParameters();
    const money = value => Number(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const recovery = Number(batch?.estimatedRecoveryPct || 0);
    const baseRow = '<div class="flex justify-between py-1 border-b border-base-300"><span>Statutory base FRP (' + esc(season.seasonLabel) + ', ' + esc(season.source) + '):</span><strong>₹' + money(season.frpPerMt) + ' / MT at ' + esc(season.baseRecoveryPct) + '% recovery</strong></div>';
    const batchRows = batch ?
      '<div class="flex justify-between py-1 border-b border-base-300"><span>Gross / tare:</span><strong>' + money(batch.grossWeightMt) + ' / ' + money(batch.tareWeightMt) + ' MT</strong></div>' +
      '<div class="flex justify-between py-1 border-b border-base-300"><span>Net cane weight:</span><strong>' + money(batch.netPayableMt) + ' MT (' + money(batch.netPayableQuintals) + ' Qtl)</strong></div>' +
      '<div class="flex justify-between py-1 border-b border-base-300"><span>Lab CCS:</span><strong>' + recovery.toFixed(2) + '% (' + (recovery - Number(season.baseRecoveryPct) >= 0 ? '+' : '') + (recovery - Number(season.baseRecoveryPct)).toFixed(2) + '% vs base)</strong></div>' + baseRow +
      '<div class="flex justify-between py-1 border-b border-base-300"><span>Recovery adjustment:</span><strong>₹' + money(batch.recoveryPremiumPerMt) + ' / MT</strong></div>' +
      '<div class="flex justify-between py-1 border-b border-base-300"><span>Mill quality adjustment, not statutory:</span><strong>₹' + money(batch.qualityAdjPerMt) + ' / MT</strong></div>' +
      '<div class="flex justify-between py-1 border-b border-base-300"><span>Cut-to-gate (' + (batch.deltaTHours == null ? 'cut time not recorded' : Number(batch.deltaTHours).toFixed(1) + ' h · ' + esc(batch.freshnessClass || '')) + '):</span><strong>₹' + money(batch.freshnessAdjPerMt) + ' / MT freshness adjustment</strong></div>' +
      '<div class="flex justify-between py-1.5 border-t border-base-300 font-bold"><span>Final rate:</span><strong>₹' + money(batch.finalRatePerMt) + ' / MT</strong></div>' +
      '<div class="flex justify-between py-1 font-bold"><span>Batch payable:</span><strong>₹' + money(batch.totalPayableInr) + '</strong></div>' :
      '<p class="alert alert-info">No weighbridge batch is linked to this trip yet, so a settlement receipt is not available.</p>' + baseRow;
    modal.innerHTML = '<div class="bg-base-100 border-2 border-base-300 shadow-2xl max-w-lg w-full p-6 text-base-content flex flex-col gap-4">' +
      '<div class="border-b border-base-300 pb-3"><span class="text-xs font-bold uppercase text-secondary">' + esc(tripId || 'Trip') + '</span><h3 class="text-base font-bold mt-1">Sugarcane FRP settlement receipt</h3><p class="text-xs text-base-content/80">Season ' + esc(season.seasonLabel) + ' · ' + esc(season.source) + '</p></div>' +
      '<div class="space-y-2 text-xs font-mono-num bg-base-200 p-4 border border-base-300">' + batchRows + '</div>' +
      '<div class="flex justify-end"><button type="button" onclick="window.FarmerPortal.closeFrpReceiptModal()" class="btn btn-outline btn-sm">Close</button></div></div>';
    modal.classList.remove('hidden');
  }

  function closeFrpReceiptModal() {
    const modal = document.getElementById('frp-receipt-modal');
    if (modal) modal.classList.add('hidden');
  }

  // MODAL 3: SIMULATED SMS / WHATSAPP DISPATCH ALERT
  function openSmsModal(tripId) {
    let modal = document.getElementById('sms-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'sms-modal';
      modal.className = 'fixed inset-0 z-50 bg-neutral text-neutral-content backdrop-blur-xs flex items-center justify-center p-4';
      document.body.appendChild(modal);
    }

    modal.innerHTML =
      '<div class="bg-base-100 rounded-2xl border border-base-300 shadow-2xl max-w-sm w-full p-5 text-base-content flex flex-col gap-3.5 animate-in fade-in">' +
      '  <div class="flex justify-between items-center border-b border-base-300 pb-2.5">' +
      '    <div class="flex items-center gap-2">' +
      '      <span class="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold text-sm text-primary-content" aria-hidden="true">SMS</span>' +
      '      <div><h4 class="font-bold text-sm text-base-content">SMS alert</h4><small class="text-base-content/80 font-mono-num">+91 98224 51902</small></div>' +
      '    </div>' +
      '    <span class="px-2 py-0.5 rounded text-[10px] bg-primary/10 text-primary font-bold">DELIVERED</span>' +
      '  </div>' +
      '  <div id="sms-message" class="p-3 bg-primary/10 rounded-xl border border-primary/40 text-xs font-mono-num text-base-content leading-relaxed">' +
      '    <strong>[MahaCane Tracker]</strong><br>' +
      '    Dear Rajendra Patil, your harvest pass <strong>TP-MH-901</strong> has been approved.<br><br>' +
      '    • Vehicle: <strong>MH-09-CV-4821</strong><br>' +
      '    • Driver: Vikramjit Shinde (+91 94230 77814)<br>' +
      '    • Pickup ETA: 2 hours<br>' +
      '    • Mill: Shri Datta Sugar Mill, Shirol.<br>' +
      '    Please begin harvesting the cane.' +
      '  </div>' +
      '  <div class="flex justify-end gap-2 pt-1">' +
      '    <button type="button" onclick="window.FarmerPortal.copySmsMessage()" class="px-3 py-1.5 rounded-lg bg-primary font-bold text-xs text-primary-content">Copy message</button>' +
      '    <button type="button" onclick="window.FarmerPortal.closeSmsModal()" class="px-3 py-1.5 rounded-lg bg-base-200 text-base-content/80 font-bold text-xs border border-base-300">Close</button>' +
      '  </div>' +
      '</div>';
    modal.classList.remove('hidden');
  }

  function copyTextFallback(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    try {
      textarea.select();
      return document.execCommand('copy');
    } finally {
      textarea.remove();
    }
  }

  async function copySmsMessage() {
    const message = document.getElementById('sms-message');
    if (!message) {
      window.AppUI.showToast('Copy failed', 'The SMS message is unavailable. Reopen the alert and try again.');
      return;
    }

    const text = message.innerText.trim();
    try {
      if (window.isSecureContext && navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          if (!copyTextFallback(text)) throw new Error('Clipboard access was denied');
        }
      } else if (!copyTextFallback(text)) {
        throw new Error('Clipboard access is unavailable');
      }

      window.AppUI.showToast('Copied SMS', 'SMS message text copied to clipboard', 'emerald');
      closeSmsModal();
    } catch {
      window.AppUI.showToast('Copy failed', 'Your browser could not copy the SMS. Select the message and copy it manually.');
    }
  }

  function closeSmsModal() {
    const modal = document.getElementById('sms-modal');
    if (modal) modal.classList.add('hidden');
  }

  function render(container) {
    const state = window.AppStore.getState();
    const user = state.currentUser;
    if (!user) { container.innerHTML = ''; const notice = document.createElement('div'); notice.className = state.apiError ? 'alert alert-error' : 'alert alert-info'; notice.textContent = state.apiError || 'Loading your farmer account…'; container.appendChild(notice); return; }
    const trips = state.trips;
    const selectedTrip =
      trips.find(function (t) {
        return t.tripId === state.selectedTripIdForMap;
      }) || trips[0];

    const presetOptionsHtml = window.MahaData.PLOT_LOCATIONS.map(function (p) {
      return '<option value="' + p.id + '">' + p.label + '</option>';
    }).join('') + (state.savedPlots || []).map(p => '<option value="' + escapeHtml(p.id) + '">' + escapeHtml(p.label) + ' · saved</option>').join('');

    const lang = window.AppLanguage && window.AppLanguage.get ? window.AppLanguage.get() : 'en';
    const millOptionsHtml = window.MahaData.SUGAR_MILLS.map(function (m) {
      const mName = lang === 'mr' ? (m.nameMr || m.name) : m.name;
      const mDist = lang === 'mr' ? (m.districtMr || m.district) : m.district;
      return (
        '<option value="' + escapeHtml(m.millId) + '">' +
        escapeHtml(mName) + ' (' + escapeHtml(mDist) + ') • ' + m.capacityTcd + ' TCD' +
        '</option>'
      );
    }).join('');
    if (!window.__mahaMillLangBound) {
      window.__mahaMillLangBound = true;
      window.addEventListener('mahalanguagechange', function (ev) {
        const sel = document.getElementById('farmer-target-mill');
        if (!sel || !window.MahaData || !window.MahaData.SUGAR_MILLS) return;
        const nextLang = (ev && ev.detail && ev.detail.language) || (window.AppLanguage && window.AppLanguage.get ? window.AppLanguage.get() : 'en');
        const currentVal = sel.value;
        Array.from(sel.options).forEach(function (opt) {
          const mill = window.MahaData.SUGAR_MILLS.find(function (m) { return m.millId === opt.value; });
          if (!mill) return;
          const mName = nextLang === 'mr' ? (mill.nameMr || mill.name) : mill.name;
          const mDist = nextLang === 'mr' ? (mill.districtMr || mill.district) : mill.district;
          opt.textContent = mName + ' (' + mDist + ') • ' + mill.capacityTcd + ' TCD';
        });
        sel.value = currentVal;
      });
    }

    // Build Trip Selector Tabs
    const tripCardsHtml = trips.map(function (t) {
      const isSelected = selectedTrip && t.tripId === selectedTrip.tripId;
      const badgeCls =
        t.status === 'awarded'
          ? 'bg-primary/10 text-primary border-primary/40'
          : t.status === 'settled'
          ? 'bg-base-200 text-secondary border-base-300'
          : 'bg-warning/10 text-warning border-warning/40';
      const statusLabel =
        t.status === 'awarded'
          ? 'Awarded'
          : t.status === 'settled'
          ? 'Settled'
          : 'Open';

      return (
        '<button type="button" onclick="window.FarmerPortal.handleSelectTrip(\'' + t.tripId + '\')" class="farmer-trip-card p-3 text-left rounded-xl border transition ' + (isSelected ? 'border-primary/40 bg-primary/10 shadow-xs ring-1 border-base-300' : 'border-base-300 bg-base-100 hover:border-base-300') + '">' +
        '  <div class="flex items-center justify-between">' +
        '    <span class="font-mono-num font-bold text-xs text-base-content">' + t.tripId + '</span>' +
        '    <span class="px-2 py-0.5 rounded text-[10px] font-bold ' + badgeCls + '">' + statusLabel + '</span>' +
        '  </div>' +
        '  <div class="text-xs text-base-content/80 mt-1.5 truncate font-semibold">' + t.plotAddress.split(',')[0] + ' → ' + t.targetMillName.split(',')[0] + '</div>' +
        '  <div class="flex items-center justify-between text-[11px] text-base-content/80 font-mono-num mt-1">' +
        '    <span>' + t.quantityMt + ' MT (' + (t.quantityQuintals || t.quantityMt * 10) + ' Qtl)</span>' +
        '    <span>' + t.caneVariety + '</span>' +
        '  </div>' +
        (t.settlement && t.settlement.totalPayableInr != null
          ? '<div class="mt-2 pt-1.5 border-t border-base-300 flex items-center justify-between text-xs font-mono-num"><span class="text-base-content/80">Confirmed payout:</span><strong class="text-primary font-extrabold">₹' + Number(t.settlement.totalPayableInr).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</strong></div>'
          : '') +
        '</button>'
      );
    }).join('');

    // Sort bids for selected trip
    const sortedBids = selectedTrip ? selectedTrip.bids.slice() : [];
    if (bidSortBy === 'fare_asc') {
      sortedBids.sort(function (a, b) { return a.proposedFareInr - b.proposedFareInr; });
    } else if (bidSortBy === 'eta_asc') {
      sortedBids.sort(function (a, b) { return a.etaPickupHrs - b.etaPickupHrs; });
    } else if (bidSortBy === 'rating_desc') {
      sortedBids.sort(function (a, b) { return b.rating - a.rating; });
    }

    const lowestFare = sortedBids.length > 0
      ? Math.min.apply(null, sortedBids.map(function (b) { return b.proposedFareInr; }))
      : 0;

    const bidsHtml = sortedBids.map(function (b) {
      const isLowest = b.proposedFareInr === lowestFare && sortedBids.length > 1;
      const isAccepted = b.status === 'accepted';
      return (
        '<div class="farmer-bid-card p-4 transition-all ' + (isAccepted ? 'bg-primary/10 border-primary/40 ring-1 border-base-300' : 'bg-base-100 border-base-300 hover:border-base-300') + '">' +
        '  <div class="flex flex-wrap items-start justify-between gap-3">' +
        '    <div>' +
        '      <div class="flex flex-wrap items-center gap-2">' +
        '        <h4 class="text-sm font-bold text-base-content">' + b.transporterName + '</h4>' +
        (isLowest ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-primary/10 text-primary border border-primary/40">Best value</span>' : '') +
        (isAccepted ? '<span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-primary text-primary-content">Awarded</span>' : '') +
        '      </div>' +
        '      <p class="text-xs text-base-content/80 mt-1">' +
        '        <span class="font-medium text-base-content">' + b.vehicleType + '</span> • Reg: <span class="font-mono-num font-bold">' + b.vehicleRegNo + '</span> • Pickup ETA: <strong class="text-warning font-mono-num">' + b.etaPickupHrs + ' hrs</strong> • Rating: <strong class="text-primary">' + (b.rating == null ? 'Not rated' : Number(b.rating).toFixed(1)) + '</strong>' +
        '      </p>' +
        '      <p class="text-xs text-base-content/80 mt-1 italic">"' + b.notes + '"</p>' +
        '    </div>' +
        '    <div class="text-right flex flex-col items-end justify-between">' +
        '      <div class="font-mono-num text-lg font-extrabold text-base-content">₹' + b.proposedFareInr.toLocaleString('en-IN') + '</div>' +
        '      <div class="font-mono-num text-xs text-base-content/80">₹' + b.ratePerMtInr + ' / MT (₹' + (b.ratePerMtInr / 10).toFixed(1) + ' / Qtl)</div>' +
        (selectedTrip.status === 'open'
          ? '<button type="button" onclick="window.FarmerPortal.handleAwardBid(\'' + selectedTrip.tripId + '\', \'' + b.bidId + '\')" class="mt-2.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-primary hover:bg-primary shadow-xs transition text-primary-content">Accept quote</button>'
          : isAccepted
          ? '<div class="mt-2 flex flex-col gap-1 items-end">' +
            '  <span class="inline-flex items-center gap-1 text-xs font-mono-num font-bold text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/40">Pass: ' + (selectedTrip.gatePassCode || 'TP-MH-901') + '</span>' +
            '  <div class="flex gap-1.5 mt-1">' +
            '    <button type="button" onclick="window.FarmerPortal.openTodchiParchiModal(\'' + selectedTrip.tripId + '\')" class="btn btn-neutral btn-xs">View pass</button>' +
            '    <button type="button" onclick="window.FarmerPortal.openFrpReceiptModal(\'' + selectedTrip.tripId + '\')" class="px-2.5 py-1 rounded bg-base-300 text-[11px] font-bold hover:bg-base-300 text-base-content">FRP receipt ₹</button>' +
            '  </div>' +
            '</div>'
          : '<span class="mt-2 text-xs text-base-content/80">Bidding closed</span>') +
        '    </div>' +
        '  </div>' +
        '</div>'
      );
    }).join('');

    const confirmedPayouts = (state.confirmedPayouts && state.confirmedPayouts.length)
      ? state.confirmedPayouts
      : trips.filter(t => t.settlement && t.settlement.totalPayableInr != null).map(t => Object.assign({ tripId: t.tripId, farmerId: t.farmerId, caneVariety: t.caneVariety }, t.settlement));

    const confirmedPayoutsHtml = confirmedPayouts.length
      ? '<section class="card bg-base-100 text-base-content border border-primary/40 card-body mb-4" aria-label="Confirmed mill payouts">' +
        '  <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-base-300">' +
        '    <div><div class="eyebrow">Sugar mill settlement</div><h3 class="text-base sm:text-lg font-bold">Confirmed Mill Payouts</h3></div>' +
        '    <span class="badge badge-success">' + confirmedPayouts.length + ' Confirmed</span>' +
        '  </div>' +
        '  <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">' +
        confirmedPayouts.map(p => {
          const dt = (p.confirmedAt || p.arrivedAt) ? new Date(p.confirmedAt || p.arrivedAt).toLocaleDateString('en-IN') : '—';
          return '<div class="p-3.5 rounded-xl bg-base-200 border border-base-300 flex flex-wrap items-center justify-between gap-3">' +
            '  <div class="text-xs space-y-0.5">' +
            '    <div class="font-mono-num font-bold text-base-content">' + escapeHtml(p.batchId || 'WB') + (p.tripId ? ' · ' + escapeHtml(p.tripId) : '') + '</div>' +
            '    <div class="text-base-content/80">Farmer ID: <strong class="font-mono-num">' + escapeHtml(p.farmerId || user.farmerId || '—') + '</strong> · Net Wt: <strong class="font-mono-num">' + Number(p.netPayableMt || 0).toFixed(2) + ' MT</strong></div>' +
            '    <div class="text-base-content/75">Date: <span class="font-mono-num">' + escapeHtml(dt) + '</span> · Rate: <span class="font-mono-num">₹' + Number(p.finalRatePerMt || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '/MT</span></div>' +
            '  </div>' +
            '  <div class="text-right">' +
            '    <span class="text-[11px] uppercase tracking-wider text-base-content/75 block">Confirmed Payout</span>' +
            '    <strong class="text-xl font-extrabold font-mono-num text-primary">₹' + Number(p.totalPayableInr || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</strong>' +
            '  </div>' +
            '</div>';
        }).join('') +
        '  </div>' +
        '</section>'
      : '';

    container.innerHTML =
      '<div class="farmer-dashboard text-base-content">' +
      window.AppStore.renderTripSignals() +
      confirmedPayoutsHtml +
      '  <!-- BANNER 1: FARMER BENEFIT & FRESHNESS SUCROSE INVERSION GAUGE -->' +
      '  <div class="farmer-sla-card">' +
      '    <div class="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-primary/40">' +
      '      <div>' +
      '        <div class="flex items-center gap-2">' +
      '          <span class="px-2 py-0.5 rounded text-[10px] font-mono-num font-bold bg-primary text-primary-content">Farmer financial protection</span>' +
      '          <span class="text-xs text-primary font-mono-num font-semibold">Sugar recovery protection</span>' +
      '        </div>' +
      '        <h3 class="text-base sm:text-lg font-bold mt-1 text-base-content">Farmer portal • Harvest-to-crush freshness target under 12 hours</h3>' +
      '      </div>' +
      '      <div class="flex gap-2">' +
      '        <button type="button" onclick="window.FarmerPortal.openTodchiParchiModal(\'' + (selectedTrip ? selectedTrip.tripId : '') + '\')" class="btn btn-primary btn-sm">Harvest pass</button>' +
      '        <button type="button" onclick="window.FarmerPortal.openFrpReceiptModal(\'' + (selectedTrip ? selectedTrip.tripId : '') + '\')" class="px-3 py-1.5 rounded-lg bg-base-300 hover:bg-base-300 font-bold text-xs shadow-xs text-base-content">FRP receipt ₹</button>' +
      '      </div>' +
      '    </div>' +
      '    <!-- Freshness SLA 3-Stage Progress Gauge -->' +
      '    <div class="mt-3.5 pt-1">' +
      '      <div class="flex justify-between items-center text-[11px] mb-1.5 text-base-content/80 font-medium">' +
      '        <span>Sugar loss protection after harvest:</span>' +
      '        <strong class="text-primary font-mono-num">100% sugar retained (0% inversion loss)</strong>' +
      '      </div>' +
      '      <div class="grid grid-cols-3 gap-2.5 text-center text-xs">' +
      '        <div class="p-2.5 rounded-xl bg-primary border border-primary/40">' +
      '          <span class="text-[10px] text-primary-content font-bold block uppercase tracking-wider">0–12 hours (fresh cane)</span>' +
      '          <span class="text-xs font-bold mt-0.5 block text-primary-content">Best recovery • Full FRP + premium</span>' +
      '        </div>' +
      '        <div class="p-2.5 rounded-xl bg-warning/20 border border-warning/40">' +
      '          <span class="text-[10px] text-warning font-bold block uppercase tracking-wider">12–24 hours (moderate)</span>' +
      '          <span class="text-xs font-semibold text-base-content/80 mt-0.5 block">Slight moisture loss (-0.3% Pol)</span>' +
      '        </div>' +
      '        <div class="p-2.5 rounded-xl bg-error/20 border border-error/40">' +
      '          <span class="text-[10px] text-error font-bold block uppercase tracking-wider">24+ hours (stale cane)</span>' +
      '          <span class="text-xs font-semibold text-base-content/80 mt-0.5 block">Inversion loss • Dextran penalty</span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <!-- Top Section: Plot & Crop Registration Form + Interactive Route Map -->' +
      '  <div class="farmer-main-grid">' +
      '    <!-- Left 5 Cols: Plot & Crop Registration Form -->' +
      '    <div class="farmer-card farmer-form-card">' +
      '      <div class="farmer-card-heading">' +
      '        <span class="text-[11px] font-mono-num uppercase tracking-wider text-primary font-bold">1. Plot and crop registration</span>' +
      '        <h2 class="text-base sm:text-lg font-bold mt-0.5">Register cane and request transport</h2>' +
      '        <p class="text-xs text-primary mt-0.5">Add plot coordinates, harvest date, and delivery mill</p>' +
      '      </div>' +
      '      <form onsubmit="window.FarmerPortal.handleRegisterTripSubmit(event)" class="p-5 space-y-3.5 text-xs sm:text-sm">' +
      '        <div>' +
      '          <label class="block text-xs font-semibold text-base-content/80 mb-1">Select a registered plot</label>' +
      '          <select id="farmer-plot-preset" onchange="window.FarmerPortal.handlePresetPlotChange(this.value)" class="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-base-300 bg-base-200 focus:bg-base-100 focus:ring-2 focus:border-base-300 focus:outline-none">' +
      presetOptionsHtml +
      '          </select>' +
      '        </div>' +
      '        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
      '          <div class="sm:col-span-2">' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">Plot address and Gat number *</label>' +
      '            <input type="text" id="farmer-plot-address" value="' + escapeHtml(user.plotAddress || '') + '" placeholder="Enter plot address and Gat number" oninput="window.FarmerPortal.updateLivePreviewRoute()" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '          </div>' +
      '          <div>' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">District *</label>' +
      '            <input type="text" id="farmer-plot-district" value="" placeholder="Enter district" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '          </div>' +
      '        </div>' +
      '        <div class="grid grid-cols-2 gap-3">' +
      '          <div>' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">Latitude (°N) *</label>' +
      '            <input type="number" step="0.0001" id="farmer-plot-lat" value="" placeholder="e.g. 16.6912" oninput="window.FarmerPortal.updateLivePreviewRoute()" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '          </div>' +
      '          <div>' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">Longitude (°E) *</label>' +
      '            <input type="number" step="0.0001" id="farmer-plot-lng" value="" placeholder="e.g. 74.2448" oninput="window.FarmerPortal.updateLivePreviewRoute()" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '          </div>' +
      '        </div>' +
      '        <div class="flex flex-wrap items-center gap-2"><button type="button" class="btn btn-outline btn-sm" onclick="window.FarmerPortal.useCurrentLocation()">Use my current location</button><p id="farmer-location-status" class="form-help" role="status" aria-live="polite">Use your device location or click the map to place the plot marker.</p></div>' +
      '        <div class="grid grid-cols-2 gap-3 pt-1 border-t border-base-300">' +
      '          <div>' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">Quantity (metric tonnes) *</label>' +
      '            <input type="number" step="0.5" min="5" max="500" id="farmer-qty-mt" value="" placeholder="e.g. 48" oninput="window.FarmerPortal.syncWeightUnits(\'mt\')" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num font-bold text-primary focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '          </div>' +
      '          <div>' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">Quantity (quintals, 1 MT = 10 Qtl)</label>' +
      '            <input type="number" step="5" min="50" max="5000" id="farmer-qty-qtl" value="" placeholder="e.g. 480.0" oninput="window.FarmerPortal.syncWeightUnits(\'qtl\')" class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num text-base-content/80 focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '          </div>' +
      '        </div>' +
      '        <div class="grid grid-cols-2 gap-3">' +
      '          <div>' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">Cane variety</label>' +
      '            <select id="farmer-cane-variety" class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 bg-base-100 focus:ring-2 focus:border-base-300 focus:outline-none">' +
      '              <option value="Co 86032">Co 86032 (high sugar recovery)</option>' +
      '              <option value="CoM 0265">CoM 0265 (Phule 265)</option>' +
      '              <option value="Co 94012">Co 94012 (early maturing)</option>' +
      '              <option value="CoC 671">CoC 671</option>' +
      '            </select>' +
      '          </div>' +
      '          <div>' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">Crop season</label>' +
      '            <select id="farmer-crop-type" class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 bg-base-100 focus:ring-2 focus:border-base-300 focus:outline-none">' +
      '              <option value="Adsali (18-Month)">Adsali (18-month)</option>' +
      '              <option value="Pre-Seasonal">Pre-seasonal</option>' +
      '              <option value="Suru (12-Month)">Suru (12-month)</option>' +
      '              <option value="Ratoon">Ratoon</option>' +
      '            </select>' +
      '          </div>' +
      '        </div>' +
      '        <div>' +
      '          <label class="block text-xs font-semibold text-base-content/80 mb-1">Destination mill *</label>' +
      '          <select id="farmer-target-mill" onchange="window.FarmerPortal.updateLivePreviewRoute()" class="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-base-300 bg-base-100 font-medium text-base-content focus:ring-2 focus:border-base-300 focus:outline-none">' +
      millOptionsHtml +
      '          </select>' +
      '        </div>' +
      '        <div class="grid grid-cols-2 gap-3">' +
      '          <div>' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">Harvest date *</label>' +
      '            <input type="date" id="farmer-harvest-date" value="2026-10-18" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num focus:ring-2 focus:border-base-300 focus:outline-none" />' +
      '          </div>' +
      '          <div>' +
      '            <label class="block text-xs font-semibold text-base-content/80 mb-1">Harvest time window *</label>' +
      '            <select id="farmer-harvest-window" class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 bg-base-100 focus:ring-2 focus:border-base-300 focus:outline-none">' +
      '              <option value="05:30 AM – 09:30 AM (Fresh Morning Cut)">05:30 AM – 09:30 AM (fresh morning cut)</option>' +
      '              <option value="07:00 AM – 11:00 AM">07:00 AM – 11:00 AM</option>' +
      '              <option value="04:00 PM – 07:30 PM">04:00 PM – 07:30 PM</option>' +
      '            </select>' +
      '          </div>' +
      '        </div>' +
      '        <div id="farmer-live-calc-strip" class="pt-1"></div>' +
      '        <button type="submit" class="w-full py-2.5 px-4 rounded-xl text-sm font-bold bg-primary hover:bg-primary shadow-sm transition flex items-center justify-center gap-2 text-primary-content">' +
      '          <span>Submit cane and request transporter bids</span>' +
      '          <span>→</span>' +
      '        </button>' +
      '      </form>' +
      '    </div>' +
      '    <!-- Right 7 Cols: Interactive Map & Listed Trips -->' +
      '    <div class="farmer-map-column flex flex-col gap-6">' +
      '      <div class="farmer-card farmer-map-card">' +
      '        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">' +
      '          <div>' +
      '            <span class="text-[11px] font-mono-num uppercase tracking-wider text-primary font-bold">2. Map and route</span>' +
      '            <h3 class="text-base sm:text-lg font-bold text-base-content">Plot-to-mill route and distance</h3>' +
      '          </div>' +
      '          <span class="px-2.5 py-1 rounded-full text-xs font-mono-num font-semibold bg-primary/10 text-primary border border-primary/40">Cut-to-Crush: &lt; 12 hrs</span>' +
      '        </div>' +
      '        <div id="farmer-interactive-map" class="w-full"></div>' +
      '        <div class="mt-4 pt-4 border-t border-base-300">' +
      '          <div class="flex items-center justify-between mb-2">' +
      '            <span class="text-xs font-bold uppercase tracking-wider text-base-content/80">Your trips</span>' +
      '            <span class="text-xs text-base-content/80 font-mono-num">' + trips.length + ' Active Trips</span>' +
      '          </div>' +
      '          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">' +
      tripCardsHtml +
      '          </div>' +
      (selectedTrip && selectedTrip.status === 'awarded' ? '<div class="mt-3 flex flex-wrap items-center gap-3">' + (!selectedTrip.harvestedAt ? '<button type="button" onclick="window.FarmerPortal.markHarvestStarted(\'' + selectedTrip.tripId + '\')" class="btn btn-primary btn-sm">Mark harvest started</button>' : '<span class="badge badge-success">Cut ' + new Date(selectedTrip.harvestedAt).toLocaleString() + '</span>') + '<span class="text-xs text-base-content/70">' + escapeHtml(selectedTrip.assumptionText || ('Estimate, based on ' + window.AppStore.getPricingPolicy().polLossUnitsPerDay + '% loss per 24h')) + ' · freshness clock updates with trip data.</span></div>' : '') +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <!-- Bottom Section: Transporter Bidding & Selection Dashboard -->' +
      '  <div class="farmer-card farmer-bids-card">' +
      '    <div class="farmer-market-heading">' +
      '      <div>' +
      '        <span class="text-[11px] font-mono-num uppercase tracking-wider text-warning font-bold">3. Transporter bids</span>' +
      '        <h3 class="text-base sm:text-lg font-bold mt-0.5">' +
      (selectedTrip ? 'Quotes for ' + selectedTrip.tripId + ' (' + selectedTrip.plotAddress.split(',')[0] + ' → ' + selectedTrip.targetMillName.split(',')[0] + ')' : 'Transporter quotes') +
      '</h3>' +
      '      </div>' +
      '      <div class="flex flex-wrap items-center gap-1.5 text-xs">' +
      '        <span class="text-base-content/80 mr-1">Sort bids:</span>' +
        '        <button type="button" onclick="window.FarmerPortal.setBidSort(\'fare_asc\')" class="px-2.5 py-1 rounded-lg font-medium transition ' + (bidSortBy === 'fare_asc' ? 'bg-primary text-primary-content' : 'bg-base-300 text-base-content/80 hover:bg-base-300') + '">Lowest fare ↑</button>' +
        '        <button type="button" onclick="window.FarmerPortal.setBidSort(\'eta_asc\')" class="px-2.5 py-1 rounded-lg font-medium transition ' + (bidSortBy === 'eta_asc' ? 'bg-primary text-primary-content' : 'bg-base-300 text-base-content/80 hover:bg-base-300') + '">Fastest pickup ↑</button>' +
        '        <button type="button" onclick="window.FarmerPortal.setBidSort(\'rating_desc\')" class="px-2.5 py-1 rounded-lg font-medium transition ' + (bidSortBy === 'rating_desc' ? 'bg-primary text-primary-content' : 'bg-base-300 text-base-content/80 hover:bg-base-300') + '">Top rating</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="p-5">' +
      (sortedBids.length > 0
        ? '<div class="grid grid-cols-1 md:grid-cols-2 gap-4">' + bidsHtml + '</div>'
        : '<div class="p-8 text-center bg-base-200 rounded-xl border border-dashed border-base-300 text-base-content/80 text-sm">' +
          'No bids received yet for ' + (selectedTrip ? selectedTrip.tripId : 'this trip') + '. Transporters are reviewing your request.' +
          '</div>') +
      '    </div>' +
      '  </div>' +
      '</div>';

    if (state.apiError) { const notice = document.createElement('div'); notice.className = 'alert alert-error mb-4'; notice.textContent = state.apiError; container.prepend(notice); }
    // Render interactive map for selected trip
    if (selectedTrip) {
      window.MapEngine.renderCorridorMap('farmer-interactive-map', {
        plotLat: selectedTrip.plotLat,
        plotLng: selectedTrip.plotLng,
        millLat: selectedTrip.millLat,
        millLng: selectedTrip.millLng,
        plotLabel: selectedTrip.plotAddress.split(',')[0],
        millLabel: selectedTrip.targetMillName.split(',')[0],
        highwayCorridor: selectedTrip.highwayCorridor
      });
    }
    updateLivePreviewRoute();
  }

  return {
    render: render,
    handlePresetPlotChange: handlePresetPlotChange,
    syncWeightUnits: syncWeightUnits,
    updateLivePreviewRoute: updateLivePreviewRoute,
    handleRegisterTripSubmit: handleRegisterTripSubmit,
    handleSelectTrip: handleSelectTrip,
    markHarvestStarted: markHarvestStarted,
    useCurrentLocation: useCurrentLocation,
    setBidSort: setBidSort,
    handleAwardBid: handleAwardBid,
    openTodchiParchiModal: openTodchiParchiModal,
    closeTodchiParchiModal: closeTodchiParchiModal,
    openFrpReceiptModal: openFrpReceiptModal,
    closeFrpReceiptModal: closeFrpReceiptModal,
    openSmsModal: openSmsModal,
    copySmsMessage: copySmsMessage,
    closeSmsModal: closeSmsModal
  };
})();
