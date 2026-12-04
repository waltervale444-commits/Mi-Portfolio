
// 1. Nombre y versión de la caché
const CACHE_NAME = "mi-portfolio-v1";

// 2. Archivos principales que queremos guardar
const ARCHIVOS_CACHE = [
    "./",
    "./index.html",
    "./manifest.json",
    "./css/estilos.css",
    "./js/script.js",
    "./img/icons/iconoW.png",
    "./img/icons/iconoW1.png"
];

// 3. Evento INSTALL: instalación del Service Worker
self.addEventListener("install", (event) => {

    // Abrimos la caché y guardamos los archivos
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(ARCHIVOS_CACHE);
            })
    );

    // Activamos el nuevo Service Worker sin esperar
    self.skipWaiting();
});

// 4. Evento ACTIVATE: activación del Service Worker
self.addEventListener("activate", (event) => {

    // Eliminamos las cachés de versiones anteriores
    event.waitUntil(
        caches.keys().then((nombresCache) => {
            return Promise.all(
                nombresCache.map((nombre) => {
                    if (
                        nombre.startsWith("mi-portfolio-") &&
                        nombre !== CACHE_NAME
                    ) {
                        return caches.delete(nombre);
                    }
                })
            );
        })
    );

    // El Service Worker comienza a controlar las páginas abiertas
    self.clients.claim();
});

// 5. Evento FETCH: interceptamos las solicitudes
self.addEventListener("fetch", (event) => {

    // Solo trabajamos con solicitudes GET del mismo origen
    if (
        event.request.method !== "GET" ||
        new URL(event.request.url).origin !== self.location.origin
    ) {
        return;
    }

    // Para las páginas HTML, intentamos primero acceder a Internet
    if (event.request.mode === "navigate") {

        event.respondWith(
            fetch(event.request)
                .then((respuesta) => {

                    // Guardamos la respuesta si fue correcta
                    if (respuesta.ok) {
                        const copia = respuesta.clone();

                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(event.request, copia);
                        });
                    }

                    return respuesta;
                })
                .catch(async () => {

                    // Si no hay Internet, buscamos el portfolio en caché
                    return (
                        await caches.match(event.request) ||
                        await caches.match("./index.html") ||
                        await caches.match("./")
                    );
                })
        );

        return;
    }

    // Para CSS, JavaScript, imágenes y otros recursos:
    // primero buscamos en la caché
    event.respondWith(
        caches.match(event.request).then((respuestaCache) => {

            // Si existe en caché, la devolvemos
            if (respuestaCache) {
                return respuestaCache;
            }

            // Si no existe, intentamos descargarla
            return fetch(event.request).then((respuesta) => {

                // Guardamos una copia de la respuesta correcta
                if (respuesta.ok) {
                    const copia = respuesta.clone();

                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, copia);
                    });
                }

                return respuesta;
            });
        })
    );
});
