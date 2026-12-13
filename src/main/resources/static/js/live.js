(() => {
  if (window.MAHA_LEGACY_MODE) return;
  let source, timer, poll, delay = 1000, stopped = false;
  const refresh = () => window.AppStore?.refresh?.();
  function connect() {
    if (stopped || !window.AppStore) return;
    source = new EventSource('/api/events');
    source.onopen = () => { delay = 1000; clearInterval(poll); poll = null; };
    const update = () => { refresh(); window.dispatchEvent(new Event('maha-live-update')); };
    ['trip-created','bid-created','trip-awarded','trip-status','weighbridge-entry','alert-created','mill-trip-created','mill-bid-created','mill-trip-awarded','mill-trip-status'].forEach(type => source.addEventListener(type, update));
    source.onerror = () => { source.close(); if (!poll) poll = setInterval(update, 20000); clearTimeout(timer); timer = setTimeout(connect, delay); delay = Math.min(delay * 2, 30000); };
  }
  document.addEventListener('DOMContentLoaded', connect, { once: true });
  window.addEventListener('beforeunload', () => { stopped = true; source?.close(); clearInterval(poll); clearTimeout(timer); });
})();
