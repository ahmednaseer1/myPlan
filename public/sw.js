self.addEventListener("install", event => {
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    self.clients.claim();
});

self.addEventListener("message", event => {
    if (event.data?.type === "WATER_REMINDER") {
        self.registration.showNotification("Drink Water 💧", {
            body: event.data.body,
            icon: "/icon.png",
            badge: "/icon.png"
        });
    }
});