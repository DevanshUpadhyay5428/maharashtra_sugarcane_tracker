(() => {
    const key = 'agriTrackTheme';
    window.AppUI = window.AppUI || {};
    window.AppUI.renderPortalHeader = () => '';
    window.AppUI.showToast = function (title, body, tone) {
        let region = document.getElementById('app-toast-container');
        if (!region) {
            region = document.createElement('div');
            region.id = 'app-toast-container';
            document.body.appendChild(region);
        } else if (region.parentElement !== document.body) {
            document.body.appendChild(region);
        }
        region.className = 'toast toast-top toast-end';
        region.setAttribute('aria-live', 'polite');
        region.style.cssText = 'position:fixed;top:1.25rem;right:1.25rem;z-index:9999;display:flex;flex-direction:column;gap:0.5rem;pointer-events:none;max-width:24rem;';

        const alertClass = (tone === 'rose' || tone === 'error')
            ? 'alert-error'
            : (tone === 'amber' || tone === 'warning')
                ? 'alert-warning'
                : (tone === 'emerald' || tone === 'success')
                    ? 'alert-success'
                    : 'alert-info';

        const toast = document.createElement('div');
        toast.className = `alert ${alertClass} shadow-lg`;
        toast.style.cssText = 'pointer-events:auto;min-width:16rem;';
        const content = document.createElement('div');
        const heading = document.createElement('strong');
        heading.textContent = title || 'Notification';
        const message = document.createElement('p');
        message.textContent = body || '';
        content.append(heading, message);
        toast.appendChild(content);
        region.appendChild(toast);
        setTimeout(() => toast.remove(), 4500);
    };
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    let preference;

    try {
        preference = localStorage.getItem(key) || 'system';
    } catch {
        preference = 'system';
    }
    if (!['light', 'dark', 'system'].includes(preference)) preference = 'system';

    function applyTheme() {
        const theme = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
        const root = document.documentElement;
        const changed = root.dataset.theme !== theme;
        root.dataset.theme = theme;
        root.dataset.themePreference = preference;
        const colorSchemeValue = theme === 'light' ? 'only light' : 'dark';
        root.style.colorScheme = colorSchemeValue;
        document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', colorSchemeValue);
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d1e24' : '#123f2e');
        document.querySelectorAll('.theme-toggle').forEach(toggle => {
            const label = `Color theme: ${preference}; showing ${theme} mode`;
            toggle.setAttribute('aria-label', label);
            toggle.title = label;
        });
        document.querySelectorAll('[data-theme-icon]').forEach(icon => {
            icon.textContent = theme === 'dark' ? '☾' : '☀';
        });
        document.querySelectorAll('[data-theme-choice]').forEach(button => {
            button.setAttribute('aria-pressed', String(button.dataset.themeChoice === preference));
        });
        if (changed) document.dispatchEvent(new CustomEvent('themechange', { detail: { theme, preference } }));
    }

    document.addEventListener('click', event => {
        const button = event.target.closest('[data-theme-choice]');
        if (button) {
            preference = button.dataset.themeChoice;
            try { localStorage.setItem(key, preference); } catch { /* Theme still applies for this page. */ }
            applyTheme();
            button.closest('details').open = false;
        }
        if (!event.target.closest('.theme-control')) {
            document.querySelectorAll('.theme-control details[open]').forEach(menu => { menu.open = false; });
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        document.querySelectorAll('.theme-control details[open]').forEach(menu => {
            menu.open = false;
            menu.querySelector('summary').focus();
        });
    });
    system.addEventListener?.('change', () => { if (preference === 'system') applyTheme(); });
    window.addEventListener('storage', event => {
        if (event.key !== key) return;
        preference = ['light', 'dark', 'system'].includes(event.newValue) ? event.newValue : 'system';
        applyTheme();
    });

    applyTheme();
    document.addEventListener('DOMContentLoaded', () => {
        applyTheme();
        window.lucide?.createIcons();
    }, { once: true });
})();
