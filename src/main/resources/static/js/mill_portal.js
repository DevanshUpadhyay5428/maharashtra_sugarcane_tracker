/**
 * ============================================================================
 * MahaCane Tracker — Sugar Mill Portal
 * File: src/components/mill_portal.js
 * Features:
 *   1. Gate Reception & Batch Pricing Engine:
 *      - Weighbridge data entry (Gross weight vs Tare weight -> Net weight)
 *      - Quality assessment lab logging (Pol %, Brix %, Reducing Sugars & Dextran,
 *        Trash Deductions %)
 *      - Automated Batch Pricing Calculator (FRP + Recovery Premium + Quality Adj)
 *   2. Mass Balance & Yearly Production Analytics Dashboard:
 *      - Input & Output Ledger Page (Annual Cane Crushed MT alongside yearly
 *        Sugar MT, Ethanol KL, Bagasse MT, and Molasses MT)
 *      - Dynamic Multi-Graph Analytics: 5 dedicated, independent Chart.js graphs
 *        (X-axis = Year, Y-axis = Total Amount in MT / KL) with instant inline re-render
 * ============================================================================
 */

window.MillPortal = (function () {
  let chartInstances = {};
  const themeColor = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  function destroyCharts() {
    Object.keys(chartInstances).forEach(function (k) {
      if (chartInstances[k] && typeof chartInstances[k].destroy === 'function') {
        try {
          chartInstances[k].destroy();
        } catch (e) {}
      }
    });
    chartInstances = {};
  }

  function loadTripIntoWeighbridge(tripId) {
    const state = window.AppStore.getState();
    const trip = state.trips.find(function (t) {
      return t.tripId === tripId;
    });
    if (!trip) return;

    const farmerEl = document.getElementById('wb-farmer-name');
    const farmerIdEl = document.getElementById('wb-farmer-id');
    const varietyEl = document.getElementById('wb-cane-variety');
    const grossEl = document.getElementById('wb-gross-mt');
    const tareEl = document.getElementById('wb-tare-mt');
    const tripIdEl = document.getElementById('wb-trip-id');
    const arrivalEl = document.getElementById('wb-arrived-at');

    const tareMt = 9.5;
    const grossMt = Number((trip.quantityMt + tareMt).toFixed(2));

    if (tripIdEl) tripIdEl.value = trip.tripId;
    if (farmerIdEl) farmerIdEl.value = trip.farmerId || '';
    if (farmerEl) farmerEl.value = trip.farmerName || '';
    if (varietyEl) varietyEl.value = trip.caneVariety;
    if (grossEl) grossEl.value = grossMt;
    if (tareEl) tareEl.value = tareMt;
    if (arrivalEl) arrivalEl.value = new Date().toISOString().slice(0, 16);

    recalculateLivePricing();
    if (trip.farmerId) {
      lookupFarmerPayment(trip.farmerId, null, trip.tripId);
    }
    if (window.AppUI) {
      window.AppUI.showToast(
        'Loaded Trip ' + trip.tripId + ' onto Weighbridge',
        trip.farmerName + ' (' + trip.quantityMt + ' MT ' + trip.caneVariety + ') staged for lab quality & FRP pricing.',
        'indigo'
      );
    }
  }

  function readWeighbridgeFormParams() {
    function val(id, fallback) {
      const el = document.getElementById(id);
      return el ? el.value : fallback;
    }
    const tripId = val('wb-trip-id', '');
    const trip = window.AppStore.getState().trips.find(row => row.tripId === tripId);
    const arrivalRaw = val('wb-arrived-at', '');
    const arrival = arrivalRaw ? new Date(arrivalRaw) : new Date();
    const start = trip && (trip.harvestedAt || trip.dispatchedAt);
    const deltaTHours = start && Number.isFinite(arrival.getTime()) ? Math.max(0, (arrival - new Date(start)) / 3600000) : null;
    return {
      tripId: tripId,
      arrivedAt: arrival.toISOString(),
      deltaTHours: deltaTHours,
      farmerId: val('wb-farmer-id', ''),
      farmerName: val('wb-farmer-name', ''),
      caneVariety: val('wb-cane-variety', ''),
      grossWeightMt: val('wb-gross-mt', 57.5),
      tareWeightMt: val('wb-tare-mt', 9.5),
      trashDeductionPct: val('wb-trash-pct', val('wb-trash', 2.0)),
      polPct: val('wb-pol-pct', val('wb-pol', 14.35)),
      brixPct: val('wb-brix-pct', val('wb-brix', 20.80)),
      reducingSugarsPct: val('wb-reducing-pct', 0.36),
      dextranPpm: val('wb-dextran-ppm', val('wb-dextran', 135)),
      baseFrpPerMt: val('wb-base-frp', window.AppStore.getSeasonParameters().frpPerMt)
    };
  }

  function recalculateLivePricing() {
    const params = readWeighbridgeFormParams();
    const calc = window.AppStore.calculateBatchPricing(params);
    const netInput = document.getElementById('wb-net-mt');
    if (netInput) netInput.value = calc.netPayableMt.toFixed(2);
    const previewEl = document.getElementById('wb-live-pricing-card');
    if (!previewEl) {
      const season = window.AppStore.getSeasonParameters();
      const text = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
      text('statutory-frp-badge', 'Statutory base FRP: ₹' + Number(season.frpPerMt).toLocaleString('en-IN') + '/MT at ' + season.baseRecoveryPct + '% recovery (season ' + season.seasonLabel + ', ' + season.source + ')');
      text('res-ccs', calc.estimatedRecoveryPct.toFixed(2) + '%');
      text('res-rec-diff', (calc.estimatedRecoveryPct >= Number(season.baseRecoveryPct) ? '+' : '') + (calc.estimatedRecoveryPct - Number(season.baseRecoveryPct)).toFixed(2) + '%');
      text('res-base-frp', '₹' + Number(season.frpPerMt).toLocaleString('en-IN', { minimumFractionDigits: 2 }) + '/MT · season ' + season.seasonLabel + ' · ' + season.source);
      text('res-premium', (calc.recoveryPremiumPerMt >= 0 ? '+' : '') + '₹' + calc.recoveryPremiumPerMt.toFixed(2) + '/MT');
      text('res-quality-adjustment', (calc.qualityAdjPerMt >= 0 ? '+' : '') + '₹' + calc.qualityAdjPerMt.toFixed(2) + '/MT');
      text('res-final-rate', '₹' + calc.finalRatePerMt.toLocaleString('en-IN', { minimumFractionDigits: 2 }) + ' / MT · season ' + season.seasonLabel + ' · ' + season.source);
      text('res-total-payout', '₹' + calc.totalPayableInr.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
      return;
    }

    const premSign = calc.recoveryPremiumPerMt >= 0 ? '+' : '';
    const qualSign = calc.qualityAdjPerMt >= 0 ? '+' : '';

    previewEl.innerHTML =
      '<div class="p-5 rounded-xl bg-neutral text-neutral-content border border-base-300 space-y-4">' +
      '  <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-base-300">' +
      '    <div>' +
      '      <span class="text-[11px] font-mono-num uppercase text-neutral-content/85 font-bold">Automated Batch Pricing Calculator (FRP Engine)</span>' +
      '      <h4 class="text-base font-bold text-neutral-content">Live Farmer Cane Payment Advice (Patti)</h4>' +
      '    </div>' +
      '    <span class="px-2.5 py-1 rounded-full text-xs font-mono-num font-bold bg-primary text-primary-content border border-primary/40">Recovery: ' + calc.estimatedRecoveryPct.toFixed(2) + '% | Purity: ' + calc.purityPct.toFixed(1) + '%</span>' +
      '  </div>' +
      '  <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">' +
      '    <div class="p-2.5 rounded-lg bg-base-300 border border-base-300">' +
      '      <span class="text-base-content/80 block">Raw Cane (Gross - Tare)</span>' +
      '      <span class="font-mono-num text-sm font-bold text-base-content">' + calc.rawCaneMt.toFixed(3) + ' MT</span>' +
      '    </div>' +
      '    <div class="p-2.5 rounded-lg bg-base-300 border border-base-300">' +
      '      <span class="text-base-content/80 block">Trash Deduction (' + calc.trashDeductionPct + '%)</span>' +
      '      <span class="font-mono-num text-sm font-bold text-error">-' + calc.trashDeductionMt.toFixed(3) + ' MT</span>' +
      '    </div>' +
      '    <div class="p-2.5 rounded-lg bg-primary border border-primary/40">' +
      '      <span class="text-primary-content block">Net Payable Weight</span>' +
      '      <span class="font-mono-num text-sm font-extrabold text-primary-content">' + calc.netPayableMt.toFixed(3) + ' MT (' + calc.netPayableQuintals.toFixed(1) + ' Qtl)</span>' +
      '    </div>' +
      '    <div class="p-2.5 rounded-lg bg-base-300 border border-base-300">' +
      '      <span class="text-base-content/80 block">Effective Rate / MT</span>' +
      '      <span class="font-mono-num text-sm font-bold text-warning">₹' + calc.finalRatePerMt.toLocaleString('en-IN', { minimumFractionDigits: 2 }) + '</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-1 text-neutral-content/80 font-mono-num">' +
      '    <div>Statutory base FRP (' + calc.seasonLabel + ', ' + calc.frpSource + '): <strong class="text-neutral-content">₹' + calc.baseFrpPerMt.toFixed(2) + '/MT at ' + window.AppStore.getSeasonParameters().baseRecoveryPct + '% recovery</strong></div>' +
      '    <div>Recovery Premium: <strong class="text-neutral-content">' + premSign + '₹' + calc.recoveryPremiumPerMt.toFixed(2) + '/MT</strong></div>' +
      '    <div>Mill quality adjustment, not statutory: <strong class="text-neutral-content">' + qualSign + '₹' + calc.qualityAdjPerMt.toFixed(2) + '/MT</strong></div>' +
      '    <div>Freshness adjustment (' + (calc.deltaTHours == null ? 'cut time not recorded' : calc.deltaTHours.toFixed(1) + ' h · ' + calc.freshnessClass) + '): <strong class="text-neutral-content">' + (calc.freshnessAdjPerMt >= 0 ? '+' : '') + '₹' + calc.freshnessAdjPerMt.toFixed(2) + '/MT</strong></div>' +
      '    <div class="col-span-full text-neutral-content/80">' + window.AppStore.getPricingPolicy().note + ' · ' + window.AppStore.getPricingPolicy().polLossUnitsPerDay + '% estimated loss per 24h is informational</div>' +
      '  </div>' +
      '  <div class="pt-3 border-t border-base-300 flex flex-wrap items-center justify-between gap-3">' +
      '    <div>' +
      '      <span class="text-xs text-neutral-content/80 block">Final Payable Amount to Farmer</span>' +
      '      <span class="text-2xl font-extrabold font-mono-num text-neutral-content">₹' + calc.totalPayableInr.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</span>' +
      '    </div>' +
      '    <button type="submit" class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-primary hover:bg-primary text-primary-content transition shadow-md">Approve &amp; Log Weighbridge Batch →</button>' +
      '  </div>' +
      '</div>';
  }

  function resetWeighbridgeForm() {
    const fieldIds = [
      'wb-trip-selector', 'wb-trip-id', 'wb-arrived-at',
      'wb-farmer-id', 'wb-farmer-name', 'wb-cane-variety',
      'wb-gross-mt', 'wb-tare-mt', 'wb-net-mt',
      'wb-pol-pct', 'wb-brix-pct', 'wb-dextran-ppm', 'wb-trash-pct',
      'wb-pol', 'wb-brix', 'wb-dextran', 'wb-trash'
    ];
    fieldIds.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    const text = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    text('res-ccs', '—');
    text('res-rec-diff', '—');
    text('res-premium', '—');
    text('res-quality-adjustment', '—');
    text('res-final-rate', '—');
    text('res-total-payout', '₹0.00');
  }

  async function handleWeighbridgeSubmit(event) {
    if (event) event.preventDefault();
    const statusEl = document.getElementById('wb-confirm-status');
    const confirmBtn = document.getElementById('wb-confirm-payout-btn');
    try {
      const params = readWeighbridgeFormParams();
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = 'Confirming and saving payout to Database & Excel…';
      }
      if (confirmBtn) confirmBtn.disabled = true;
      const logged = await window.AppStore.logWeighbridgeBatch(params);
      if (logged) {
        const currentBatches = window.AppStore.getState().weighbridgeBatches || [];
        if (!currentBatches.some(b => b.batchId === logged.batchId)) {
          currentBatches.unshift(logged);
        }
        renderConfirmedBatches();
        resetWeighbridgeForm();
        if (logged.farmerId) {
          lookupFarmerPayment(logged.farmerId, logged.totalPayableInr, logged.batchId, true);
        }
        if (statusEl) {
          statusEl.hidden = false;
          statusEl.textContent = 'Confirmed batch ' + logged.batchId + ': ₹' + Number(logged.totalPayableInr || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' saved to Database & Excel.';
        }
        if (window.AppUI) {
          window.AppUI.showToast(
            'Payout Confirmed (' + logged.batchId + ')',
            'Payable ₹' + Number(logged.totalPayableInr || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 }) + ' confirmed for ' + (logged.farmerName || 'Farmer') + ' (' + logged.netPayableMt + ' MT net).',
            'emerald'
          );
        }
      } else if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = window.AppStore.getState().apiError || 'Could not confirm payout. Ensure your mill is selected and inputs are valid.';
      }
    } catch (err) {
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = (err && err.message) ? err.message : 'Could not confirm payout.';
      }
    } finally {
      if (confirmBtn) confirmBtn.disabled = false;
    }
  }

  function renderConfirmedBatches() {
    const tbody = document.getElementById('wb-confirmed-batches-body');
    if (!tbody) return;
    const esc = v => String(v ?? '—').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const rows = window.AppStore.getState().weighbridgeBatches || [];
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-base-content/75">No confirmed payouts yet.</td></tr>';
      return;
    }
    tbody.innerHTML = rows.map(b => {
      const dateStr = (b.confirmedAt || b.arrivedAt || b.timestamp) ? new Date(b.confirmedAt || b.arrivedAt || b.timestamp).toLocaleDateString('en-IN') : '—';
      const actionCell = b.farmerId
        ? '<button type="button" class="btn btn-outline btn-xs" data-farmer-id="' + esc(b.farmerId) + '" data-amount="' + esc(b.totalPayableInr ?? '') + '" data-batch-id="' + esc(b.batchId) + '" onclick="window.MillPortal.viewBatchUpi(this)">View UPI / QR</button>'
        : '<span class="opacity-60">—</span>';
      return '<tr>' +
        '<td class="font-mono-num font-semibold">' + esc(b.batchId) + '</td>' +
        '<td class="font-mono-num">' + esc(b.farmerId || '—') + '</td>' +
        '<td>' + esc(b.farmerName || '—') + '</td>' +
        '<td class="font-mono-num">' + Number(b.netPayableMt || 0).toFixed(2) + '</td>' +
        '<td class="font-mono-num">' + esc(dateStr) + '</td>' +
        '<td class="font-mono-num">₹' + Number(b.finalRatePerMt || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</td>' +
        '<td class="font-mono-num font-bold text-primary">₹' + Number(b.totalPayableInr || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</td>' +
        '<td>' + actionCell + '</td>' +
        '</tr>';
    }).join('');
  }

  function escHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  async function lookupFarmerPayment(farmerId, amountInr, refLabel, scrollIntoView) {
    const card = document.getElementById('wb-farmer-upi-card');
    const metaEl = document.getElementById('wb-upi-farmer-meta');
    const amountEl = document.getElementById('wb-upi-amount-badge');
    const bodyEl = document.getElementById('wb-upi-body');
    const id = String(farmerId || '').trim();
    if (!card || !bodyEl) return;
    if (!id) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    if (metaEl) metaEl.textContent = (refLabel ? refLabel + ' · ' : '') + 'Farmer ID: ' + id;
    if (amountEl) {
      const numericAmt = Number(amountInr);
      amountEl.textContent = (amountInr != null && amountInr !== '' && Number.isFinite(numericAmt) && numericAmt > 0)
        ? '₹' + numericAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        : '';
    }
    bodyEl.textContent = 'Looking up farmer UPI details…';
    try {
      const resp = await fetch('/api/mill/weighbridge/farmer-payment?farmerId=' + encodeURIComponent(id), { cache: 'no-store', headers: { Accept: 'application/json' } });
      if (!resp.ok) throw new Error('Could not load farmer UPI details.');
      const info = await resp.json();
      if (!info.found) {
        bodyEl.innerHTML = '<p class="text-warning text-xs">No registered farmer account matched Farmer ID <strong class="font-mono-num">' + escHtml(id) + '</strong>.</p>';
        return;
      }
      if (metaEl) {
        metaEl.textContent = (refLabel ? refLabel + ' · ' : '') + (info.farmerName || 'Farmer') + ' (' + info.farmerId + ')';
      }
      if (!info.upiId && !info.hasUpiQr) {
        bodyEl.innerHTML = '<p class="text-base-content/75 text-xs">This farmer has not added a UPI ID or QR code in their Overview profile yet.</p>';
        return;
      }
      const numericAmt = Number(amountInr);
      const hasAmt = amountInr != null && amountInr !== '' && Number.isFinite(numericAmt) && numericAmt > 0;
      const upiLink = info.upiId
        ? 'upi://pay?pa=' + encodeURIComponent(info.upiId) + '&pn=' + encodeURIComponent(info.farmerName || 'Farmer') + (hasAmt ? '&am=' + encodeURIComponent(numericAmt.toFixed(2)) : '') + '&cu=INR'
        : '';
      const qrBlock = info.hasUpiQr && info.qrUrl
        ? '<div class="p-2 bg-white border border-base-300 shrink-0"><img src="' + escHtml(info.qrUrl) + '" alt="Farmer UPI QR code" class="w-32 h-32 object-contain" /></div>'
        : '<div class="w-32 h-32 border border-dashed border-base-300 bg-base-200 grid place-items-center text-center text-[11px] opacity-75 p-2 shrink-0">No QR uploaded</div>';
      const upiBlock = info.upiId
        ? '<div class="space-y-1.5">' +
            '<div class="text-[11px] uppercase tracking-wider opacity-70 font-semibold">UPI ID</div>' +
            '<div class="font-mono-num font-bold text-sm text-primary break-all">' + escHtml(info.upiId) + '</div>' +
            '<div class="flex flex-wrap gap-2 pt-1">' +
              '<button type="button" class="btn btn-outline btn-xs" data-upi-id="' + escHtml(info.upiId) + '" onclick="window.MillPortal.copyFarmerUpi(this)">Copy UPI ID</button>' +
              '<a class="btn btn-primary btn-xs" href="' + escHtml(upiLink) + '">Open UPI App</a>' +
            '</div>' +
          '</div>'
        : '<div class="text-xs opacity-75">No UPI ID text added (scan QR code to pay).</div>';
      bodyEl.innerHTML = '<div class="flex flex-wrap items-center gap-4">' + qrBlock + '<div class="min-w-0 flex-1">' + upiBlock + '</div></div>';
      if (scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (err) {
      bodyEl.innerHTML = '<p class="text-error text-xs">' + escHtml(err.message || 'Could not load farmer UPI details.') + '</p>';
    }
  }

  function lookupFarmerPaymentFromInput() {
    const idEl = document.getElementById('wb-farmer-id');
    const payoutEl = document.getElementById('res-total-payout');
    const rawAmt = payoutEl ? payoutEl.textContent.replace(/[^0-9.]/g, '') : '';
    lookupFarmerPayment(idEl ? idEl.value : '', rawAmt, 'Preview', false);
  }

  function viewBatchUpi(btn) {
    if (!btn) return;
    lookupFarmerPayment(btn.dataset.farmerId, btn.dataset.amount, btn.dataset.batchId, true);
  }

  async function copyFarmerUpi(btn) {
    const upi = btn && btn.dataset ? btn.dataset.upiId : '';
    if (!upi) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(upi);
      } else {
        const ta = document.createElement('textarea');
        ta.value = upi;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      const orig = btn.textContent;
      btn.textContent = 'Copied!';
      setTimeout(() => { btn.textContent = orig; }, 1800);
    } catch (_) {}
  }

  // Mass Balance Auto-Estimator & Inline Editor
  function autoEstimateOutputsFromCane() {
    const caneEl = document.getElementById('mb-input-cane');
    if (!caneEl) return;
    const caneMt = parseFloat(caneEl.value) || 1200000;
    const sugarEl = document.getElementById('mb-input-sugar');
    const ethanolEl = document.getElementById('mb-input-ethanol');
    const bagasseEl = document.getElementById('mb-input-bagasse');
    const molassesEl = document.getElementById('mb-input-molasses');

    // Standard Maharashtra Co-op Mill Mass Balance Ratios:
    // ~11.1% Sugar, ~29.0% Bagasse, ~4.35% Molasses, ~29.5 L Ethanol per MT cane (under B-heavy/syrup mix)
    if (sugarEl) sugarEl.value = Math.round(caneMt * 0.111);
    if (ethanolEl) ethanolEl.value = Math.round(caneMt * 0.0295);
    if (bagasseEl) bagasseEl.value = Math.round(caneMt * 0.29);
    if (molassesEl) molassesEl.value = Math.round(caneMt * 0.0435);
  }

  function populateMassBalanceFormForYear(year) {
    const state = window.AppStore.getState();
    const row = state.massBalanceLedger.find(function (r) {
      return r.year === parseInt(year, 10);
    });
    if (!row) return;

    const yrEl = document.getElementById('mb-input-year');
    const caneEl = document.getElementById('mb-input-cane');
    const sugarEl = document.getElementById('mb-input-sugar');
    const ethanolEl = document.getElementById('mb-input-ethanol');
    const bagasseEl = document.getElementById('mb-input-bagasse');
    const molassesEl = document.getElementById('mb-input-molasses');

    if (yrEl) yrEl.value = row.year;
    if (caneEl) caneEl.value = row.caneCrushedMt;
    if (sugarEl) sugarEl.value = row.sugarMt;
    if (ethanolEl) ethanolEl.value = row.ethanolKl;
    if (bagasseEl) bagasseEl.value = row.bagasseMt;
    if (molassesEl) molassesEl.value = row.molassesMt;

    if (window.AppUI) {
      window.AppUI.showToast(
        'Loaded Year ' + row.year + ' into Inline Editor',
        'Modify any input or output figure and click "Save & Re-Render 5 Graphs".',
        'indigo'
      );
    }
  }

  async function handleMassBalanceSubmit(event) {
    if (event) event.preventDefault();
    const year = document.getElementById('mb-input-year').value;
    const caneCrushedMt = document.getElementById('mb-input-cane').value;
    const sugarMt = document.getElementById('mb-input-sugar').value;
    const ethanolKl = document.getElementById('mb-input-ethanol').value;
    const bagasseMt = document.getElementById('mb-input-bagasse').value;
    const molassesMt = document.getElementById('mb-input-molasses').value;

    const saved = await window.AppStore.upsertMassBalanceYear({
      year: year,
      caneCrushedMt: caneCrushedMt,
      sugarMt: sugarMt,
      ethanolKl: ethanolKl,
      bagasseMt: bagasseMt,
      molassesMt: molassesMt
    });

    if (saved && window.AppUI) {
      window.AppUI.showToast(
        'Mass Balance Ledger Updated (Year ' + saved.year + ')',
        'All 5 dedicated input & output analytics graphs re-rendered in real time.',
        'emerald'
      );
    }
  }

  async function handleDeleteYear(year) {
    const ok = await window.AppStore.deleteMassBalanceYear(year);
    if (ok && window.AppUI) {
      window.AppUI.showToast('Year ' + year + ' Removed', 'Charts updated.', 'amber');
    }
  }

  // Render the 5 Independent Dedicated Graphs (X-axis = Year, Y-axis = Total Amount)
  function renderFiveIndependentGraphs() {
    destroyCharts();
    if (typeof window.Chart === 'undefined') return;

    const ledger = window.AppStore.getState().massBalanceLedger;
    const years = ledger.map(function (r) { return String(r.year); });

    const palette = [themeColor('--color-primary'), themeColor('--color-info'), themeColor('--color-accent'), themeColor('--color-secondary'), themeColor('--color-warning')];
    const graphConfigs = [
      {
        canvasId: 'mill-chart-cane',
        title: 'Raw Input: Total Sugarcane Crushed (MT)',
        unitLabel: 'Metric Tonnes (MT)',
        data: ledger.map(function (r) { return r.caneCrushedMt; }),
        borderColor: palette[0],
        bgColor: `color-mix(in srgb, ${palette[0]} 18%, transparent)`,
        type: 'bar'
      },
      {
        canvasId: 'mill-chart-sugar',
        title: 'Output 1: White Crystal Sugar Produced (MT)',
        unitLabel: 'Metric Tonnes (MT)',
        data: ledger.map(function (r) { return r.sugarMt; }),
        borderColor: palette[1],
        bgColor: `color-mix(in srgb, ${palette[1]} 16%, transparent)`,
        type: 'line'
      },
      {
        canvasId: 'mill-chart-ethanol',
        title: 'Output 2: Fuel Ethanol Distilled (KL)',
        unitLabel: 'Kiloliters (KL)',
        data: ledger.map(function (r) { return r.ethanolKl; }),
        borderColor: palette[2],
        bgColor: `color-mix(in srgb, ${palette[2]} 20%, transparent)`,
        type: 'bar'
      },
      {
        canvasId: 'mill-chart-bagasse',
        title: 'Output 3: Bagasse Cogen Biomass (MT)',
        unitLabel: 'Metric Tonnes (MT)',
        data: ledger.map(function (r) { return r.bagasseMt; }),
        borderColor: palette[3],
        bgColor: `color-mix(in srgb, ${palette[3]} 16%, transparent)`,
        type: 'line'
      },
      {
        canvasId: 'mill-chart-molasses',
        title: 'Output 4: B-Heavy / C-Heavy Molasses (MT)',
        unitLabel: 'Metric Tonnes (MT)',
        data: ledger.map(function (r) { return r.molassesMt; }),
        borderColor: palette[4],
        bgColor: `color-mix(in srgb, ${palette[4]} 16%, transparent)`,
        type: 'line'
      }
    ];

    graphConfigs.forEach(function (cfg) {
      const canvas = document.getElementById(cfg.canvasId);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      chartInstances[cfg.canvasId] = new window.Chart(ctx, {
        type: cfg.type,
        data: {
          labels: years,
          datasets: [
            {
              label: cfg.title,
              data: cfg.data,
              borderColor: cfg.borderColor,
              backgroundColor: cfg.bgColor,
              borderWidth: 2.5,
              fill: true,
              tension: 0.3,
              pointRadius: 4,
              pointHoverRadius: 6,
              borderRadius: cfg.type === 'bar' ? 6 : 0
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              callbacks: {
                label: function (context) {
                  return Number(context.parsed.y).toLocaleString('en-IN') + ' ' + cfg.unitLabel;
                }
              }
            }
          },
          scales: {
            x: {
              title: {
                display: true,
                text: 'Year',
                color: themeColor('--color-base-content'),
                font: { size: 11, weight: 'bold' }
              },
              grid: { display: false }
            },
            y: {
              title: {
                display: true,
                text: cfg.unitLabel,
                color: themeColor('--color-base-content'),
                font: { size: 11, weight: 'bold' }
              },
              ticks: {
                color: themeColor('--color-base-content'),
                callback: function (value) {
                  if (value >= 1000000) return (value / 1000000).toFixed(2) + 'M';
                  if (value >= 1000) return (value / 1000).toFixed(0) + 'k';
                  return value;
                }
              }
            }
          }
        }
      });
    });
  }

  function render(container) {
    const state = window.AppStore.getState();
    const user = state.currentUser;
    if (!user) { container.innerHTML = ''; const notice = document.createElement('div'); notice.className = state.apiError ? 'alert alert-error' : 'alert alert-info'; notice.textContent = state.apiError || 'Loading your mill account…'; container.appendChild(notice); return; }
    const batches = state.weighbridgeBatches;
    const ledger = state.massBalanceLedger;
    const season = window.AppStore.getSeasonParameters();

    // Quick trip loader pills for Weighbridge
    const incomingTripPills = state.trips.slice(0, 4).map(function (t) {
      return (
        '<button type="button" onclick="window.MillPortal.loadTripIntoWeighbridge(\'' + t.tripId + '\')" class="px-2.5 py-1 rounded-lg text-xs font-mono-num bg-base-200 hover:bg-base-200 text-base-content/80 hover:text-secondary border border-base-300 transition">' +
        t.tripId + ': ' + t.farmerName.split(' ')[0] + ' (' + t.quantityMt + ' MT)' +
        '</button>'
      );
    }).join('');
    const tripOptions = '<option value="">Manual intake (no trip link)</option>' + state.trips.map(t => '<option value="' + String(t.tripId).replace(/[&<>"']/g, '') + '">' + String(t.tripId).replace(/[&<>"']/g, '') + ' · ' + String(t.farmerName || '').replace(/[&<>"']/g, '') + '</option>').join('');

    // Recent Weighbridge Batches Table Rows
    const batchRowsHtml = batches.map(function (b) {
      return (
        '<tr class="border-b border-base-300 hover:bg-base-200 text-xs">' +
        '  <td class="py-2.5 px-3 font-mono-num font-bold text-base-content">' + b.batchId + '<div class="text-[10px] text-base-content/80 font-normal">' + b.timestamp + '</div></td>' +
        '  <td class="py-2.5 px-3 font-semibold text-base-content">' + b.farmerName + '<div class="text-[10px] text-primary font-normal">' + b.caneVariety + ' (' + b.tripId + ')</div></td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num">' + b.grossWeightMt.toFixed(2) + ' / ' + b.tareWeightMt.toFixed(2) + ' MT</td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num font-bold text-primary">' + b.netPayableMt.toFixed(3) + ' MT<div class="text-[10px] text-base-content/80 font-normal">-' + b.trashDeductionPct + '% Trash</div></td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num">Pol: ' + b.polPct.toFixed(2) + '%<div class="text-[10px] text-base-content/80">Brix: ' + b.brixPct.toFixed(2) + '% | Rec: <strong>' + b.estimatedRecoveryPct.toFixed(2) + '%</strong></div></td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num">RS: ' + b.reducingSugarsPct.toFixed(2) + '%<div class="text-[10px] text-base-content/80">Dextran: ' + b.dextranPpm + ' ppm</div></td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num font-semibold text-base-content">₹' + b.finalRatePerMt.toFixed(2) + '/MT<br><small>' + window.AppStore.getSeasonParameters().seasonLabel + ' · ' + window.AppStore.getSeasonParameters().source + '</small></td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num font-extrabold text-primary">₹' + b.totalPayableInr.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</td>' +
        '</tr>'
      );
    }).join('');

    // Mass Balance Ledger Rows
    const ledgerRowsHtml = ledger.map(function (r) {
      const sugarYieldPct = r.caneCrushedMt > 0 ? ((r.sugarMt / r.caneCrushedMt) * 100).toFixed(2) : '0.00';
      const bagasseYieldPct = r.caneCrushedMt > 0 ? ((r.bagasseMt / r.caneCrushedMt) * 100).toFixed(1) : '0.0';
      return (
        '<tr class="border-b border-base-300 hover:bg-base-200 transition-colors text-xs sm:text-sm">' +
        '  <td class="py-2.5 px-3 font-mono-num font-bold text-base-content">' + r.year + '</td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num font-bold text-primary">' + r.caneCrushedMt.toLocaleString('en-IN') + ' MT</td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num font-semibold text-info">' + r.sugarMt.toLocaleString('en-IN') + ' MT <span class="text-[11px] text-base-content/80">(' + sugarYieldPct + '%)</span></td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num font-semibold text-warning">' + r.ethanolKl.toLocaleString('en-IN') + ' KL</td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num font-semibold text-info">' + r.bagasseMt.toLocaleString('en-IN') + ' MT <span class="text-[11px] text-base-content/80">(' + bagasseYieldPct + '%)</span></td>' +
        '  <td class="py-2.5 px-3 text-right font-mono-num font-semibold text-secondary">' + r.molassesMt.toLocaleString('en-IN') + ' MT</td>' +
        '  <td class="py-2.5 px-3 text-right whitespace-nowrap">' +
        '    <button type="button" onclick="window.MillPortal.populateMassBalanceFormForYear(' + r.year + ')" class="px-2.5 py-1 rounded text-xs font-semibold bg-base-200 hover:bg-base-200 text-secondary border border-base-300 mr-1">Edit Year</button>' +
        '    <button type="button" onclick="window.MillPortal.handleDeleteYear(' + r.year + ')" class="btn btn-error btn-soft btn-xs" aria-label="Delete year">Delete</button>' +
        '  </td>' +
        '</tr>'
      );
    }).join('');

    container.innerHTML =
      window.AppStore.renderTripSignals() +
      '<div class="min-h-screen bg-base-200 text-base-content flex flex-col">' +
      window.AppUI.renderPortalHeader('mill', user) +
      '  <main class="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-8">' +
      '    <!-- ================================================================== -->' +
      '    <!-- MODULE 1: GATE RECEPTION, WEIGHBRIDGE & LAB FRP BATCH PRICING      -->' +
      '    <!-- ================================================================== -->' +
      '    <section class="bg-base-100 text-base-content rounded-2xl border border-base-300 shadow-xs overflow-hidden">' +
      '      <div class="px-5 py-4 bg-gradient-to-r from-primary/20 via-base-200 to-primary/20 flex flex-wrap items-center justify-between gap-3 text-base-content">' +
      '        <div>' +
      '          <span class="text-[11px] font-mono-num uppercase tracking-wider text-secondary font-bold">1. Gate Reception &amp; Batch Pricing Engine</span>' +
      '          <h2 class="text-base sm:text-lg font-bold mt-0.5">Weighbridge Telemetry, Quality Lab Logging &amp; Automated FRP Calculator</h2>' +
      '        </div>' +
      '        <div class="flex items-center gap-2 text-xs font-mono-num">' +
      '          <span class="px-2.5 py-1 rounded bg-base-300 text-primary border border-base-300">Statutory base FRP: ₹' + Number(season.frpPerMt).toLocaleString('en-IN') + '/MT at ' + season.baseRecoveryPct + '% recovery (season ' + season.seasonLabel + ', ' + season.source + ')</span>' +
      '        </div>' +
      '      </div>' +
      '      <div class="p-5 space-y-5">' +
      '        <!-- Quick Load Incoming Trip Bar -->' +
      '        <div class="flex flex-wrap items-center gap-2 pb-3 border-b border-base-300">' +
      '          <span class="text-xs font-bold text-base-content/80 uppercase">Quick-Load Incoming Gate Trip:</span>' +
      incomingTripPills +
      '        </div>' +
      '        <form onsubmit="window.MillPortal.handleWeighbridgeSubmit(event)" class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">' +
      '          <!-- Left 7 Cols: Weighbridge + Lab Quality Inputs -->' +
      '          <div class="lg:col-span-7 space-y-4">' +
      '            <div class="p-4 rounded-xl bg-base-200 border border-base-300 space-y-3">' +
      '              <div class="text-xs font-bold uppercase tracking-wider text-base-content/80">A. Weighbridge Gross vs. Tare Entry</div>' +
      '              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Trip / Gate Pass ID</label>' +
      '                  <select id="wb-trip-id" onchange="window.MillPortal.loadTripIntoWeighbridge(this.value)" class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num bg-base-100">' + tripOptions + '</select>' +
      '                </div>' +
      '                <div><label for="wb-arrived-at" class="block text-xs font-semibold text-base-content/80 mb-1">Mill arrival time (editable)</label><input type="datetime-local" id="wb-arrived-at" oninput="window.MillPortal.recalculateLivePricing()" class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 bg-base-100" /></div>' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Farmer Name *</label>' +
      '                  <input type="text" id="wb-farmer-name" value="" placeholder="Enter farmer name" oninput="window.MillPortal.recalculateLivePricing()" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 bg-base-100" />' +
      '                </div>' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Cane Variety</label>' +
      '                  <input type="text" id="wb-cane-variety" value="" placeholder="e.g. Co 86032" class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 bg-base-100" />' +
      '                </div>' +
      '              </div>' +
      '              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Gross Weight (MT) *</label>' +
      '                  <input type="number" step="0.05" min="5" max="150" id="wb-gross-mt" value="" placeholder="e.g. 57.50" oninput="window.MillPortal.recalculateLivePricing()" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num font-bold text-base-content bg-base-100" />' +
      '                </div>' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Empty Vehicle Tare (MT) *</label>' +
      '                  <input type="number" step="0.05" min="1" max="50" id="wb-tare-mt" value="" placeholder="e.g. 9.50" oninput="window.MillPortal.recalculateLivePricing()" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num font-bold text-base-content bg-base-100" />' +
      '                </div>' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Trash Deduction (%) *</label>' +
      '                  <input type="number" step="0.1" min="0" max="15" id="wb-trash-pct" value="" placeholder="e.g. 2.0" oninput="window.MillPortal.recalculateLivePricing()" required class="w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-error/40 font-mono-num font-semibold text-error bg-base-100" />' +
      '                </div>' +
      '              </div>' +
      '            </div>' +
      '            <div class="p-4 rounded-xl bg-base-200 border border-base-300 space-y-3">' +
      '              <div class="text-xs font-bold uppercase tracking-wider text-secondary">B. Quality Assessment Lab Logging Interface (Core Sampler &amp; Polarimeter)</div>' +
      '              <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Pol % (Sucrose) *</label>' +
      '                  <input type="number" step="0.05" min="8" max="18" id="wb-pol-pct" value="" placeholder="e.g. 14.35" oninput="window.MillPortal.recalculateLivePricing()" required class="w-full px-2.5 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num font-bold text-secondary bg-base-100" />' +
      '                </div>' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Brix % (Solids) *</label>' +
      '                  <input type="number" step="0.05" min="12" max="25" id="wb-brix-pct" value="" placeholder="e.g. 20.80" oninput="window.MillPortal.recalculateLivePricing()" required class="w-full px-2.5 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num font-bold text-secondary bg-base-100" />' +
      '                </div>' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Reducing Sugars %</label>' +
      '                  <input type="number" step="0.02" min="0.1" max="3.0" id="wb-reducing-pct" value="" placeholder="e.g. 0.36" oninput="window.MillPortal.recalculateLivePricing()" required class="w-full px-2.5 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num bg-base-100" />' +
      '                </div>' +
      '                <div>' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Dextran (ppm)</label>' +
      '                  <input type="number" step="5" min="20" max="1200" id="wb-dextran-ppm" value="" placeholder="e.g. 135" oninput="window.MillPortal.recalculateLivePricing()" required class="w-full px-2.5 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num bg-base-100" />' +
      '                </div>' +
      '                <div class="col-span-2 sm:col-span-1">' +
      '                  <label class="block text-xs font-semibold text-base-content/80 mb-1">Statutory base FRP (₹/MT) · ' + season.seasonLabel + '</label>' +
      '                  <input type="number" step="0.01" min="' + season.floorFrpPerMt + '" max="' + (Number(season.frpPerMt) + 2000) + '" id="wb-base-frp" value="' + season.frpPerMt + '" readonly aria-readonly="true" title="' + season.source + '" class="w-full px-2.5 py-1.5 text-xs sm:text-sm rounded-lg border border-base-300 font-mono-num bg-base-100" />' +
      '                </div>' +
      '              </div>' +
      '            </div>' +
      '          </div>' +
      '          <!-- Right 5 Cols: Automated Batch Pricing Calculator Output -->' +
      '          <div class="lg:col-span-5" id="wb-live-pricing-card"></div>' +
      '        </form>' +
      '        <!-- Recent Weighbridge & Lab Batches Ledger -->' +
      '        <div class="pt-2">' +
      '          <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/80 mb-2.5">Approved Weighbridge &amp; Lab Quality Settlement Batches</h3>' +
      '          <div class="overflow-x-auto table-scroll border border-base-300 rounded-xl">' +
      '            <table class="w-full text-left border-collapse">' +
      '              <thead>' +
      '                <tr class="bg-base-200 border-b border-base-300 text-[11px] font-bold uppercase text-base-content/80">' +
      '                  <th class="py-2.5 px-3">Batch ID</th>' +
      '                  <th class="py-2.5 px-3">Farmer &amp; Variety</th>' +
      '                  <th class="py-2.5 px-3 text-right">Gross / Tare</th>' +
      '                  <th class="py-2.5 px-3 text-right">Net Cane Weight</th>' +
      '                  <th class="py-2.5 px-3 text-right">Pol% / Brix% / Rec%</th>' +
      '                  <th class="py-2.5 px-3 text-right">RS% &amp; Dextran</th>' +
      '                  <th class="py-2.5 px-3 text-right">Final Rate</th>' +
      '                  <th class="py-2.5 px-3 text-right">Net Payable (₹)</th>' +
      '                </tr>' +
      '              </thead>' +
      '              <tbody>' +
      batchRowsHtml +
      '              </tbody>' +
      '            </table>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +
      '    <!-- ================================================================== -->' +
      '    <!-- MODULE 2: MASS BALANCE & YEARLY PRODUCTION ANALYTICS DASHBOARD     -->' +
      '    <!-- ================================================================== -->' +
      '    <section class="bg-base-100 text-base-content rounded-2xl border border-base-300 shadow-xs overflow-hidden">' +
      '      <div class="px-5 py-4 bg-gradient-to-r from-primary/20 via-base-200 to-primary/20 flex flex-wrap items-center justify-between gap-3 text-base-content">' +
      '        <div>' +
      '          <span class="text-[11px] font-mono-num uppercase tracking-wider text-primary font-bold">2. Mass Balance &amp; Yearly Production Analytics Dashboard</span>' +
      '          <h2 class="text-base sm:text-lg font-bold mt-0.5">Annual Raw Sugarcane Input vs. Multi-Product Output Ledger &amp; 5 Independent Analytics Graphs</h2>' +
      '        </div>' +
      '        <span class="text-xs text-base-content/80 font-mono-num">X-Axis: Year | Y-Axis: Total Amount (MT / KL)</span>' +
      '      </div>' +
      '      <div class="p-5 space-y-6">' +
      '        <!-- Inline Real-Time Data-Entry Form -->' +
      '        <form onsubmit="window.MillPortal.handleMassBalanceSubmit(event)" class="p-4 rounded-xl bg-base-200 border border-base-300 space-y-3">' +
      '          <div class="flex flex-wrap items-center justify-between gap-2">' +
      '            <div>' +
      '              <span class="text-xs font-bold uppercase tracking-wider text-base-content">Inline Yearly Mass Balance Data Entry (Add New Year or Update Existing Year)</span>' +
      '              <p class="text-xs text-base-content/80">Submitting immediately updates the ledger table and re-renders all 5 dedicated product graphs below.</p>' +
      '            </div>' +
      '            <button type="button" onclick="window.MillPortal.autoEstimateOutputsFromCane()" class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 hover:bg-primary/10 text-primary border border-primary/40 transition">Auto-Calculate Standard Yield Outputs from Cane Input</button>' +
      '          </div>' +
      '          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">' +
      '            <div>' +
      '              <label class="block text-xs font-semibold text-base-content/80 mb-1">Year (X-Axis) *</label>' +
      '              <input type="number" min="2010" max="2035" id="mb-input-year" value="2027" required class="w-full px-3 py-2 text-sm rounded-lg border border-base-300 font-mono-num font-bold text-base-content bg-base-100" />' +
      '            </div>' +
      '            <div>' +
      '              <label class="block text-xs font-semibold text-primary mb-1">Cane Crushed (MT) *</label>' +
      '              <input type="number" step="1000" min="0" id="mb-input-cane" value="1420000" required class="w-full px-3 py-2 text-sm rounded-lg border border-primary/40 font-mono-num font-bold text-primary bg-base-100" />' +
      '            </div>' +
      '            <div>' +
      '              <label class="block text-xs font-semibold text-info mb-1">Sugar Output (MT) *</label>' +
      '              <input type="number" step="500" min="0" id="mb-input-sugar" value="157600" required class="w-full px-3 py-2 text-sm rounded-lg border border-info/40 font-mono-num font-semibold text-info bg-base-100" />' +
      '            </div>' +
      '            <div>' +
      '              <label class="block text-xs font-semibold text-warning mb-1">Ethanol Output (KL) *</label>' +
      '              <input type="number" step="200" min="0" id="mb-input-ethanol" value="43500" required class="w-full px-3 py-2 text-sm rounded-lg border border-warning/40 font-mono-num font-semibold text-warning bg-base-100" />' +
      '            </div>' +
      '            <div>' +
      '              <label class="block text-xs font-semibold text-info mb-1">Bagasse Output (MT) *</label>' +
      '              <input type="number" step="1000" min="0" id="mb-input-bagasse" value="411800" required class="w-full px-3 py-2 text-sm rounded-lg border border-info/40 font-mono-num font-semibold text-info bg-base-100" />' +
      '            </div>' +
      '            <div>' +
      '              <label class="block text-xs font-semibold text-secondary mb-1">Molasses Output (MT) *</label>' +
      '              <input type="number" step="500" min="0" id="mb-input-molasses" value="61700" required class="w-full px-3 py-2 text-sm rounded-lg border border-base-300 font-mono-num font-semibold text-secondary bg-base-100" />' +
      '            </div>' +
      '          </div>' +
      '          <div class="flex justify-end pt-1">' +
      '            <button type="submit" class="px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-base-300 hover:bg-base-300 shadow-sm transition text-base-content">Save Year Entry &amp; Re-Render All 5 Analytics Graphs →</button>' +
      '          </div>' +
      '        </form>' +
      '        <!-- 5 Dedicated Independent Graphs (1 Raw Input + 4 Outputs) -->' +
      '        <div>' +
      '          <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/80 mb-3">Dynamic Multi-Graph Analytics (5 Independent Product &amp; Feedstock Charts)</h3>' +
      '          <!-- Top Full-Width Raw Input Graph -->' +
      '          <div class="p-4 rounded-xl border border-primary/40 bg-primary/10 mb-4">' +
      '            <div class="flex items-center justify-between mb-2">' +
      '              <h4 class="text-sm font-bold text-primary">Graph 1 (Raw Input): Annual Total Sugarcane Crushed (Metric Tonnes)</h4>' +
      '              <span class="text-xs font-mono-num px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold">Y-Axis: Metric Tonnes (MT)</span>' +
      '            </div>' +
      '            <div class="relative h-64 w-full"><canvas id="mill-chart-cane"></canvas></div>' +
      '          </div>' +
      '          <!-- 2x2 Grid of Individual Output Product Graphs -->' +
      '          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">' +
      '            <div class="p-4 rounded-xl border border-base-300 bg-base-100">' +
      '              <div class="flex items-center justify-between mb-2">' +
      '                <h4 class="text-sm font-bold text-info">Graph 2 (Output): Annual Sugar Production (MT)</h4>' +
      '                <span class="text-xs font-mono-num px-2 py-0.5 rounded bg-info/10 text-info font-semibold">Metric Tonnes</span>' +
      '              </div>' +
      '              <div class="relative h-60 w-full"><canvas id="mill-chart-sugar"></canvas></div>' +
      '            </div>' +
      '            <div class="p-4 rounded-xl border border-base-300 bg-base-100">' +
      '              <div class="flex items-center justify-between mb-2">' +
      '                <h4 class="text-sm font-bold text-warning">Graph 3 (Output): Annual Ethanol Production (KL)</h4>' +
      '                <span class="text-xs font-mono-num px-2 py-0.5 rounded bg-warning/10 text-warning font-semibold">Kiloliters (KL)</span>' +
      '              </div>' +
      '              <div class="relative h-60 w-full"><canvas id="mill-chart-ethanol"></canvas></div>' +
      '            </div>' +
      '            <div class="p-4 rounded-xl border border-base-300 bg-base-100">' +
      '              <div class="flex items-center justify-between mb-2">' +
      '                <h4 class="text-sm font-bold text-info">Graph 4 (Output): Annual Bagasse Output (MT)</h4>' +
      '                <span class="text-xs font-mono-num px-2 py-0.5 rounded bg-info/10 text-info font-semibold">Metric Tonnes</span>' +
      '              </div>' +
      '              <div class="relative h-60 w-full"><canvas id="mill-chart-bagasse"></canvas></div>' +
      '            </div>' +
      '            <div class="p-4 rounded-xl border border-base-300 bg-base-100">' +
      '              <div class="flex items-center justify-between mb-2">' +
      '                <h4 class="text-sm font-bold text-secondary">Graph 5 (Output): Annual Molasses Output (MT)</h4>' +
      '                <span class="text-xs font-mono-num px-2 py-0.5 rounded bg-base-200 text-secondary font-semibold">Metric Tonnes</span>' +
      '              </div>' +
      '              <div class="relative h-60 w-full"><canvas id="mill-chart-molasses"></canvas></div>' +
      '            </div>' +
      '          </div>' +
      '        </div>' +
      '        <!-- Input & Output Mass Balance Ledger Table -->' +
      '        <div>' +
      '          <h3 class="text-xs font-bold uppercase tracking-wider text-base-content/80 mb-2.5">Annual Input &amp; Output Mass Balance Ledger (Click "Edit Year" to Load Any Row into Editor)</h3>' +
      '          <div class="overflow-x-auto table-scroll border border-base-300 rounded-xl">' +
      '            <table class="w-full text-left border-collapse">' +
      '              <thead>' +
      '                <tr class="bg-base-200 border-b border-base-300 text-xs font-bold uppercase text-base-content/80">' +
      '                  <th class="py-3 px-3">Year</th>' +
      '                  <th class="py-3 px-3 text-right">Raw Sugarcane Crushed (MT)</th>' +
      '                  <th class="py-3 px-3 text-right">Sugar Output (MT &amp; %)</th>' +
      '                  <th class="py-3 px-3 text-right">Ethanol Output (KL)</th>' +
      '                  <th class="py-3 px-3 text-right">Bagasse Output (MT &amp; %)</th>' +
      '                  <th class="py-3 px-3 text-right">Molasses Output (MT)</th>' +
      '                  <th class="py-3 px-3 text-right">Actions</th>' +
      '                </tr>' +
      '              </thead>' +
      '              <tbody>' +
      ledgerRowsHtml +
      '              </tbody>' +
      '            </table>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +
      '  </main>' +
      '</div>';

    if (state.apiError) { const notice = document.createElement('div'); notice.className = 'alert alert-error mb-4'; notice.textContent = state.apiError; container.prepend(notice); }
    recalculateLivePricing();
    setTimeout(renderFiveIndependentGraphs, 30);
  }

  document.addEventListener('themechange', function () {
    if (document.getElementById('mill-chart-cane')) renderFiveIndependentGraphs();
  });
  document.addEventListener('seasonparametersloaded', recalculateLivePricing);

  return {
    render: render,
    loadTripIntoWeighbridge: loadTripIntoWeighbridge,
    recalculateLivePricing: recalculateLivePricing,
    handleWeighbridgeSubmit: handleWeighbridgeSubmit,
    resetWeighbridgeForm: resetWeighbridgeForm,
    renderConfirmedBatches: renderConfirmedBatches,
    lookupFarmerPayment: lookupFarmerPayment,
    lookupFarmerPaymentFromInput: lookupFarmerPaymentFromInput,
    viewBatchUpi: viewBatchUpi,
    copyFarmerUpi: copyFarmerUpi,
    autoEstimateOutputsFromCane: autoEstimateOutputsFromCane,
    populateMassBalanceFormForYear: populateMassBalanceFormForYear,
    handleMassBalanceSubmit: handleMassBalanceSubmit,
    handleDeleteYear: handleDeleteYear
  };
})();
