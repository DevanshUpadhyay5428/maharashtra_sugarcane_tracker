const CACHE_NAME = 'mahacane-static-v4';
const OFFLINE_URL = '/offline.html';
const PRECACHE_URLS = [
    OFFLINE_URL,
    '/css/app.css?v=light-theme-fix-1',
    '/css/navbar-original.css?v=responsive-layout-1',
    '/js/theme.js?v=light-theme-fix-1',
    '/js/pwa-register.js',
    '/images/mahacane-icon.svg?v=favicon-2',
    '/images/icon-192.png',
    '/images/icon-512.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(PRECACHE_URLS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const request = event.request;
    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    // Never intercept or cache API calls, OAuth callbacks, auth routes, or live streams
    if (url.pathname.startsWith('/api/')
            || url.pathname.startsWith('/oauth2/')
            || url.pathname.startsWith('/login/oauth2/')
            || url.pathname === '/logout'
            || url.pathname.startsWith('/dashboard/profile/')) {
        return;
    }

    // Always try the live server first for HTML pages so CSRF tokens and role state stay fresh
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(() => caches.match(OFFLINE_URL))
        );
        return;
    }

    // Static assets: network-first with cache fallback
    if (url.pathname.startsWith('/css/') || url.pathname.startsWith('/js/') || url.pathname.startsWith('/images/') || url.pathname.startsWith('/vendor/')) {
        event.respondWith(
            fetch(request)
                .then(response => {
                    if (response && response.ok) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
                    }
                    return response;
                })
                .catch(() => caches.match(request))
        );
    }
});
