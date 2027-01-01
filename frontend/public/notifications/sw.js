self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { pesan: event.data ? event.data.text() : '' };
  }
  const judul = payload.judul || 'BukuMu';
  const pesan = payload.pesan || 'Ada pemberitahuan baru dari perpustakaan.';
  event.waitUntil(
    self.registration.showNotification(judul, {
      body: pesan,
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
      data: { url: '/notifikasi' },
      tag: 'bukumu-notifikasi'
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const tujuan = event.notification.data && event.notification.data.url
    ? event.notification.data.url
    : '/notifikasi';
  event.waitUntil((async () => {
    const daftar = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const klien of daftar) {
      if ('focus' in klien) {
        await klien.focus();
        if ('navigate' in klien) await klien.navigate(tujuan);
        return;
      }
    }
    await self.clients.openWindow(tujuan);
  })());
});
