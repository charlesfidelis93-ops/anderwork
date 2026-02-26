// Basic Service Worker for PWA
self.addEventListener('install', (event) => {
    console.log('SW installed');
});

self.addEventListener('activate', (event) => {
    console.log('SW activated');
});

self.addEventListener('fetch', (event) => {
    // Standard fetch logic
});
