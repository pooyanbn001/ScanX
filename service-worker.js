
const CACHE_NAME = "scanx-v1";

// فایل‌هایی که باید ذخیره شوند
const FILES_TO_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",

    "./pages/barcode.html",
    "./pages/barcode.css",
    "./pages/barcode.js",

    "./pages/scanner.html",
    "./pages/scanner.css",
    "./pages/scanner.js",

    "./assets/font/Vazir.ttf"
];


// نصب Service Worker
self.addEventListener("install", function(event) {

    event.waitUntil(

        caches.open(CACHE_NAME)
            .then(function(cache) {
                return cache.addAll(FILES_TO_CACHE);
            })

    );

    self.skipWaiting();

});


// فعال‌سازی و پاک کردن کش‌های قدیمی
self.addEventListener("activate", function(event) {

    event.waitUntil(

        caches.keys().then(function(cacheNames) {

            return Promise.all(

                cacheNames.map(function(cacheName) {

                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }

                })

            );

        })

    );

    self.clients.claim();

});


// مدیریت درخواست فایل‌ها
self.addEventListener("fetch", function(event) {

    const request = event.request;

    // فقط درخواست‌های GET
    if (request.method !== "GET") {
        return;
    }

    // فقط فایل‌های همین سایت
    if (new URL(request.url).origin !== self.location.origin) {
        return;
    }

    // صفحات HTML
    if (request.mode === "navigate") {

        event.respondWith(

            fetch(request).catch(function() {

                return caches.match(request)
                    .then(function(response) {
                        return response || caches.match("./index.html");
                    });

            })

        );

        return;

    }

    // سایر فایل‌ها
    event.respondWith(

        caches.match(request).then(function(response) {

            return response || fetch(request);

        })

    );

});
