(() => {
    const mobileForm = document.querySelector('[data-mobile-form]');
    const toggleBtn = document.querySelector('[data-toggle-mobile-form]');
    const cancelBtn = document.querySelector('[data-cancel-mobile-form]');
    const avatarInput = document.getElementById('profile-avatar-input');
    const avatarError = document.querySelector('[data-avatar-error]');
    const upiForm = document.querySelector('[data-upi-form]');
    const toggleUpiBtn = document.querySelector('[data-toggle-upi-form]');
    const cancelUpiBtn = document.querySelector('[data-cancel-upi-form]');
    const copyUpiBtn = document.querySelector('[data-copy-upi-id]');
    const upiQrInput = document.getElementById('profile-upi-qr-input');
    const upiQrError = document.querySelector('[data-upi-qr-error]');

    if (toggleUpiBtn && upiForm) {
        toggleUpiBtn.addEventListener('click', () => {
            upiForm.hidden = !upiForm.hidden;
            if (!upiForm.hidden) {
                upiForm.querySelector('input[name="upiId"]')?.focus();
            }
        });
    }

    if (cancelUpiBtn && upiForm) {
        cancelUpiBtn.addEventListener('click', () => {
            upiForm.hidden = true;
        });
    }

    if (copyUpiBtn) {
        copyUpiBtn.addEventListener('click', async () => {
            const upi = copyUpiBtn.dataset.upiId || '';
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
                const orig = copyUpiBtn.textContent;
                copyUpiBtn.textContent = 'Copied!';
                setTimeout(() => { copyUpiBtn.textContent = orig; }, 1800);
            } catch (_) {}
        });
    }

    if (upiQrInput) {
        upiQrInput.addEventListener('change', async () => {
            const file = upiQrInput.files && upiQrInput.files[0];
            if (!file) return;
            if (upiQrError) {
                upiQrError.hidden = true;
                upiQrError.textContent = '';
            }
            if (file.size > 2 * 1024 * 1024) {
                if (upiQrError) {
                    upiQrError.textContent = 'UPI QR code image must be 2 MB or smaller.';
                    upiQrError.hidden = false;
                }
                upiQrInput.value = '';
                return;
            }
            const csrf = document.querySelector('meta[name="_csrf"]')?.content;
            const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.content;
            const body = new FormData();
            body.append('qrCode', file);
            try {
                const headers = { Accept: 'application/json' };
                if (csrf && csrfHeader) headers[csrfHeader] = csrf;
                const response = await fetch('/dashboard/profile/upi-qr', {
                    method: 'POST',
                    headers,
                    body
                });
                if (!response.ok) {
                    let message = 'Could not upload UPI QR code.';
                    try {
                        const err = await response.json();
                        if (err && err.message) message = err.message;
                    } catch (_) {}
                    throw new Error(message);
                }
                window.location.reload();
            } catch (err) {
                if (upiQrError) {
                    upiQrError.textContent = err.message || 'Could not upload UPI QR code.';
                    upiQrError.hidden = false;
                }
                upiQrInput.value = '';
            }
        });
    }

    if (toggleBtn && mobileForm) {
        toggleBtn.addEventListener('click', () => {
            mobileForm.hidden = !mobileForm.hidden;
            if (!mobileForm.hidden) {
                mobileForm.querySelector('input[name="mobileNumber"]')?.focus();
            }
        });
    }

    if (cancelBtn && mobileForm) {
        cancelBtn.addEventListener('click', () => {
            mobileForm.hidden = true;
        });
    }

    const copyBtn = document.querySelector('[data-copy-farmer-id]');
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            const id = copyBtn.dataset.farmerId || '';
            if (!id) return;
            try {
                if (navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(id);
                } else {
                    const ta = document.createElement('textarea');
                    ta.value = id;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    ta.remove();
                }
                const orig = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = orig; }, 1800);
            } catch (_) {}
        });
    }

    const payoutsContainer = document.getElementById('dashboard-confirmed-payouts');
    if (payoutsContainer) {
        const esc = v => String(v ?? '—').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const refreshPayouts = async () => {
            try {
                const res = await fetch('/api/farmer/payouts', { cache: 'no-store', headers: { Accept: 'application/json' } });
                if (!res.ok) return;
                const rows = await res.json();
                if (!Array.isArray(rows) || !rows.length) return;
                payoutsContainer.innerHTML = '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">' + rows.map(p =>
                    '<div class="p-3.5 rounded-xl bg-base-200 border border-base-300 flex flex-wrap items-center justify-between gap-3">' +
                    '  <div class="text-xs space-y-0.5">' +
                    '    <div class="font-mono-num font-bold text-base-content">' + esc(p.batchId) + (p.tripId ? ' · ' + esc(p.tripId) : '') + '</div>' +
                    '    <div class="text-base-content/80">Farmer ID: <strong class="font-mono-num">' + esc(p.farmerId || '—') + '</strong> · Net Wt: <strong class="font-mono-num">' + Number(p.netPayableMt || 0).toFixed(2) + ' MT</strong></div>' +
                    '    <div class="text-base-content/75">Rate: <span class="font-mono-num">₹' + Number(p.finalRatePerMt || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '/MT</span></div>' +
                    '  </div>' +
                    '  <div class="text-right">' +
                    '    <span class="text-[11px] uppercase tracking-wider text-base-content/75 block">Confirmed Payout</span>' +
                    '    <strong class="text-xl font-extrabold font-mono-num text-primary">₹' + Number(p.totalPayableInr || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</strong>' +
                    '  </div>' +
                    '</div>'
                ).join('') + '</div>';
            } catch (_) {}
        };
        window.addEventListener('maha-live-update', refreshPayouts);
    }

    if (avatarInput) {
        avatarInput.addEventListener('change', async () => {
            const file = avatarInput.files && avatarInput.files[0];
            if (!file) return;
            if (avatarError) {
                avatarError.hidden = true;
                avatarError.textContent = '';
            }
            if (file.size > 2 * 1024 * 1024) {
                if (avatarError) {
                    avatarError.textContent = 'Profile photo must be 2 MB or smaller.';
                    avatarError.hidden = false;
                }
                avatarInput.value = '';
                return;
            }
            const csrf = document.querySelector('meta[name="_csrf"]')?.content;
            const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.content;
            const body = new FormData();
            body.append('avatar', file);
            try {
                const headers = { Accept: 'application/json' };
                if (csrf && csrfHeader) headers[csrfHeader] = csrf;
                const response = await fetch('/dashboard/profile/avatar', {
                    method: 'POST',
                    headers,
                    body
                });
                if (!response.ok) {
                    let message = 'Could not upload profile photo.';
                    try {
                        const err = await response.json();
                        if (err && err.message) message = err.message;
                    } catch (_) {}
                    throw new Error(message);
                }
                window.location.reload();
            } catch (err) {
                if (avatarError) {
                    avatarError.textContent = err.message || 'Could not upload profile photo.';
                    avatarError.hidden = false;
                }
                avatarInput.value = '';
            }
        });
    }
})();
