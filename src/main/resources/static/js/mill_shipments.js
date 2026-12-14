/**
 * Sugar Mill -> Warehouse / Wholesaler / Export Port Shipment & Logistics Bidding UI
 * Strictly separated from Farmer -> Mill shipments; uses user-entered addresses only (no dummy data).
 */
window.MillShipmentsPortal = (function () {
  let isSubmitting = false;
  let actionLock = false;
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function categoryLabel(cat) {
    if (cat === 'WAREHOUSE') return 'Warehouse';
    if (cat === 'WHOLESALER') return 'Wholesaler';
    if (cat === 'EXPORT_PORT') return 'Export Port';
    return cat || 'Destination';
  }

  function statusBadge(status) {
    const s = String(status || 'open').toLowerCase();
    if (s === 'open') return '<span class="badge badge-info">Open for Bids</span>';
    if (s === 'awarded') return '<span class="badge badge-warning">Awarded · Ready</span>';
    if (s === 'in_transit') return '<span class="badge badge-primary">In Transit</span>';
    if (s === 'delivered') return '<span class="badge badge-success">Delivered</span>';
    if (s === 'cancelled') return '<span class="badge badge-ghost">Cancelled</span>';
    return '<span class="badge">' + esc(s) + '</span>';
  }

  async function handleCreate(event) {
    event.preventDefault();
    if (isSubmitting) return;
    isSubmitting = true;
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const prevText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Posting shipment…'; }

    const errorEl = document.getElementById('mill-ship-error');
    if (errorEl) { errorEl.hidden = true; errorEl.textContent = ''; }

    const originLatRaw = form.originLat.value.trim();
    const originLngRaw = form.originLng.value.trim();
    const destLatRaw = form.destLat.value.trim();
    const destLngRaw = form.destLng.value.trim();

    const payload = {
      originAddress: form.originAddress.value.trim(),
      originLat: originLatRaw ? Number(originLatRaw) : null,
      originLng: originLngRaw ? Number(originLngRaw) : null,
      destinationCategory: form.destinationCategory.value,
      destinationAddress: form.destinationAddress.value.trim(),
      destLat: destLatRaw ? Number(destLatRaw) : null,
      destLng: destLngRaw ? Number(destLngRaw) : null,
      cargoType: form.cargoType.value.trim(),
      quantityMt: Number(form.quantityMt.value),
      pickupDate: form.pickupDate.value,
      pickupWindow: form.pickupWindow.value.trim()
    };

    try {
      const created = await window.AppStore.createMillShipment(payload);
      if (!created) {
        const errMsg = window.AppStore.getState().apiError || 'Unable to create mill shipment.';
        if (errorEl) { errorEl.textContent = errMsg; errorEl.hidden = false; }
        if (window.AppUI) window.AppUI.showToast('Submission Failed', errMsg, 'rose');
        return;
      }
      form.reset();
      if (window.AppUI) {
        window.AppUI.showToast('Outbound Shipment Posted (' + created.shipmentTripId + ')', 'Broadcast to Logistics Marketplace.', 'emerald');
      }
    } finally {
      isSubmitting = false;
      if (submitBtn && document.body.contains(submitBtn)) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevText;
      }
    }
  }

  async function awardBid(shipmentTripId, bidId) {
    if (actionLock) return;
    actionLock = true;
    try {
      const updated = await window.AppStore.awardMillShipmentBid(shipmentTripId, bidId);
      if (updated && window.AppUI) window.AppUI.showToast('Bid Awarded (' + shipmentTripId + ')', 'Gate pass ' + (updated.gatePassCode || '') + ' generated.', 'emerald');
      else if (window.AppUI) window.AppUI.showToast('Award Failed', window.AppStore.getState().apiError || 'Unable to award bid.', 'rose');
    } finally { actionLock = false; }
  }

  async function markDelivered(shipmentTripId) {
    if (actionLock) return;
    actionLock = true;
    try {
      const updated = await window.AppStore.deliverMillShipment(shipmentTripId);
      if (updated && window.AppUI) window.AppUI.showToast('Shipment Delivered', shipmentTripId + ' marked as delivered.', 'emerald');
    } finally { actionLock = false; }
  }

  async function cancelShipment(shipmentTripId) {
    if (actionLock) return;
    actionLock = true;
    try {
      const res = await window.AppStore.cancelMillShipment(shipmentTripId);
      if (res && window.AppUI) window.AppUI.showToast('Shipment Cancelled', shipmentTripId + ' has been cancelled.', 'amber');
    } finally { actionLock = false; }
  }

  function render(root) {
    if (!root || !window.AppStore) return;
    const state = window.AppStore.getState();
    const shipments = state.millShipments || [];

    const cardsHtml = shipments.length === 0
      ? '<div class="p-6 text-center text-sm text-base-content/70 border border-dashed border-base-300 rounded-xl">No outbound mill shipments yet. Use the form above to dispatch cargo to a warehouse, wholesaler, or export port.</div>'
      : shipments.map(function (s) {
          const bids = s.bids || [];
          const bidsHtml = bids.length === 0
            ? '<p class="text-xs text-base-content/70">Waiting for logistics bids…</p>'
            : '<div class="space-y-2">' + bids.map(function (b) {
                const isAccepted = b.status === 'accepted';
                return (
                  '<div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-base-200 border border-base-300 text-xs">' +
                    '<div>' +
                      '<strong>' + esc(b.transporterName || 'Transporter') + '</strong> · ' + esc(b.vehicleType || '') + ' (' + esc(b.vehicleRegNo || '') + ')' +
                      '<div class="text-base-content/70">₹' + Number(b.proposedFareInr || 0).toLocaleString('en-IN') + ' · ₹' + Math.round(b.ratePerMtInr || 0) + '/MT · ETA ' + esc(b.etaPickupHrs) + ' hrs' + (b.notes ? ' · ' + esc(b.notes) : '') + '</div>' +
                    '</div>' +
                    '<div>' +
                      (s.status === 'open'
                        ? '<button type="button" class="btn btn-xs btn-primary" onclick="window.MillShipmentsPortal.awardBid(\'' + esc(s.shipmentTripId) + '\', \'' + esc(b.bidId) + '\')">Award Bid</button>'
                        : (isAccepted ? '<span class="badge badge-success badge-sm">Accepted</span>' : '<span class="badge badge-ghost badge-sm">' + esc(b.status) + '</span>')) +
                    '</div>' +
                  '</div>'
                );
              }).join('') + '</div>';

          return (
            '<article class="card bg-base-100 text-base-content border border-base-300 border-l-4 border-l-warning">' +
              '<div class="card-body p-4 space-y-3">' +
                '<div class="flex flex-wrap items-center justify-between gap-2">' +
                  '<div class="flex flex-wrap items-center gap-2">' +
                    '<span class="badge badge-warning badge-sm font-bold">MILL → ' + esc(categoryLabel(s.destinationCategory).toUpperCase()) + '</span>' +
                    '<span class="font-mono text-xs font-bold">' + esc(s.shipmentTripId) + '</span>' +
                    statusBadge(s.status) +
                  '</div>' +
                  '<div class="flex items-center gap-2">' +
                    ((s.status === 'awarded' || s.status === 'in_transit')
                      ? '<button type="button" class="btn btn-xs btn-success" onclick="window.MillShipmentsPortal.markDelivered(\'' + esc(s.shipmentTripId) + '\')">Mark Delivered</button>'
                      : '') +
                    ((s.status === 'open' || s.status === 'awarded')
                      ? '<button type="button" class="btn btn-xs btn-outline btn-error" onclick="window.MillShipmentsPortal.cancelShipment(\'' + esc(s.shipmentTripId) + '\')">Cancel</button>'
                      : '') +
                  '</div>' +
                '</div>' +
                '<div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">' +
                  '<div><span class="text-base-content/60 block">Origin (Mill)</span><strong>' + esc(s.originAddress) + '</strong></div>' +
                  '<div><span class="text-base-content/60 block">Destination (' + esc(categoryLabel(s.destinationCategory)) + ')</span><strong>' + esc(s.destinationAddress) + '</strong></div>' +
                  '<div><span class="text-base-content/60 block">Cargo &amp; Schedule</span><strong>' + esc(s.cargoType) + ' · ' + esc(s.quantityMt) + ' MT</strong><div>Pickup: ' + esc(s.pickupDate) + (s.pickupWindow ? ' (' + esc(s.pickupWindow) + ')' : '') + '</div></div>' +
                '</div>' +
                (s.gatePassCode
                  ? '<div class="text-xs font-mono px-2.5 py-1.5 rounded bg-base-200 border border-base-300 inline-block">Gate Pass: <strong>' + esc(s.gatePassCode) + '</strong> · Awarded Fare: ₹' + Number(s.awardedFareInr || 0).toLocaleString('en-IN') + '</div>'
                  : '') +
                '<div class="pt-2 border-t border-base-300">' +
                  '<div class="text-xs font-bold uppercase tracking-wider text-base-content/70 mb-2">Logistics Bids (' + bids.length + ')</div>' +
                  bidsHtml +
                '</div>' +
              '</div>' +
            '</article>'
          );
        }).join('');

    root.innerHTML =
      '<section class="card bg-base-100 text-base-content border border-base-300 mb-6">' +
        '<div class="card-body space-y-4">' +
          '<div>' +
            '<div class="eyebrow">Mill → Warehouse / Wholesaler / Export Port</div>' +
            '<h2 class="text-lg font-bold">Request Logistics for Outbound Mill Shipments</h2>' +
            '<p class="text-xs text-base-content/70">Enter your origin and destination addresses directly. Logistics operators will see these separately from farmer cane pickups.</p>' +
          '</div>' +
          '<form id="mill-ship-create-form" class="grid grid-cols-1 md:grid-cols-3 gap-3" onsubmit="window.MillShipmentsPortal.handleCreate(event)">' +
            '<label class="text-xs font-semibold">Origin Address (Mill) *' +
              '<input name="originAddress" class="input input-bordered input-sm w-full mt-1" required maxlength="240" placeholder="Enter mill dispatch address" />' +
            '</label>' +
            '<label class="text-xs font-semibold">Destination Type *' +
              '<select name="destinationCategory" class="select select-bordered select-sm w-full mt-1" required>' +
                '<option value="">Select destination type</option>' +
                '<option value="WAREHOUSE">Warehouse</option>' +
                '<option value="WHOLESALER">Wholesaler</option>' +
                '<option value="EXPORT_PORT">Export Port</option>' +
              '</select>' +
            '</label>' +
            '<label class="text-xs font-semibold">Destination Address *' +
              '<input name="destinationAddress" class="input input-bordered input-sm w-full mt-1" required maxlength="240" placeholder="Enter warehouse, wholesaler, or port address" />' +
            '</label>' +
            '<label class="text-xs font-semibold">Cargo Type *' +
              '<input name="cargoType" class="input input-bordered input-sm w-full mt-1" required maxlength="80" placeholder="e.g. Refined Sugar, Molasses, Bagasse" />' +
            '</label>' +
            '<label class="text-xs font-semibold">Quantity (MT) *' +
              '<input name="quantityMt" type="number" step="0.01" min="0.01" class="input input-bordered input-sm w-full mt-1" required placeholder="e.g. 25" />' +
            '</label>' +
            '<label class="text-xs font-semibold">Pickup Date *' +
              '<input name="pickupDate" type="date" class="input input-bordered input-sm w-full mt-1" required />' +
            '</label>' +
            '<label class="text-xs font-semibold">Pickup Window (optional)' +
              '<input name="pickupWindow" class="input input-bordered input-sm w-full mt-1" maxlength="80" placeholder="e.g. 08:00 AM - 12:00 PM" />' +
            '</label>' +
            '<label class="text-xs font-semibold">Origin Lat / Lng (optional)' +
              '<div class="grid grid-cols-2 gap-1 mt-1">' +
                '<input name="originLat" type="number" step="any" class="input input-bordered input-sm w-full" placeholder="Lat" />' +
                '<input name="originLng" type="number" step="any" class="input input-bordered input-sm w-full" placeholder="Lng" />' +
              '</div>' +
            '</label>' +
            '<label class="text-xs font-semibold">Destination Lat / Lng (optional)' +
              '<div class="grid grid-cols-2 gap-1 mt-1">' +
                '<input name="destLat" type="number" step="any" class="input input-bordered input-sm w-full" placeholder="Lat" />' +
                '<input name="destLng" type="number" step="any" class="input input-bordered input-sm w-full" placeholder="Lng" />' +
              '</div>' +
            '</label>' +
            '<div class="md:col-span-3 flex flex-wrap items-center gap-3 pt-1">' +
              '<button type="submit" class="btn btn-primary btn-sm">Post Outbound Shipment for Logistics Bids</button>' +
              '<span id="mill-ship-error" class="text-xs text-error" role="alert" hidden></span>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</section>' +
      '<section class="space-y-3 mb-8">' +
        '<div class="flex items-center justify-between"><h3 class="text-base font-bold">Outbound Mill Shipments (' + shipments.length + ')</h3></div>' +
        cardsHtml +
      '</section>';
  }

  return {
    render: render,
    handleCreate: handleCreate,
    awardBid: awardBid,
    markDelivered: markDelivered,
    cancelShipment: cancelShipment
  };
})();
