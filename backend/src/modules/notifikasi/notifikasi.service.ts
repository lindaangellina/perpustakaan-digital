import { sendNotification, setVapidDetails } from "web-push";
import { AppDataSource } from "../../data-source";

const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
export const vapidPublik = VAPID_PUBLIC_KEY ?? null;
const pushAktif = !!(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);
if (pushAktif) {
  setVapidDetails(VAPID_SUBJECT || "mailto:admin@example.com", VAPID_PUBLIC_KEY!, VAPID_PRIVATE_KEY!);
}

export async function simpanLangganan(userId: number, endpoint: string, p256dh: string, auth: string) {
  await AppDataSource.query(
    `INSERT INTO langganan_push (user_id, endpoint, p256dh, auth) VALUES ($1, $2, $3, $4)
     ON CONFLICT (endpoint) DO UPDATE SET user_id = $1, p256dh = $3, auth = $4`,
    [userId, endpoint, p256dh, auth],
  );
}

export async function hapusLangganan(userId: number, endpoint: string) {
  await AppDataSource.query(`DELETE FROM langganan_push WHERE user_id = $1 AND endpoint = $2`, [userId, endpoint]);
}

export async function kirimPush(userId: number, judul: string, pesan: string) {
  if (!pushAktif) return;
  const daftar: { id: number; endpoint: string; p256dh: string; auth: string }[] = await AppDataSource.query(
    `SELECT id, endpoint, p256dh, auth FROM langganan_push WHERE user_id = $1`,
    [userId],
  );
  await Promise.all(
    daftar.map(async (l) => {
      try {
        await sendNotification(
          { endpoint: l.endpoint, keys: { p256dh: l.p256dh, auth: l.auth } },
          JSON.stringify({ judul, pesan }),
          { timeout: 10_000 },
        );
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        // Langganan sudah mati: hapus
        if (status === 404 || status === 410) {
          await AppDataSource.query(`DELETE FROM langganan_push WHERE id = $1`, [l.id]);
        } else {
          console.error("Push gagal:", status ?? (err as Error).message);
        }
      }
    }),
  );
}

/**
 * Membuat notifikasi yang belum ada, lalu mengirim push-nya.
 * kunci_unik membuat fungsi ini aman dipanggil berkali-kali (tidak pernah dobel).
 */
export async function prosesNotifikasi() {
  const baru: { user_id: number; jenis: string; pesan: string }[] = await AppDataSource.query(
    `INSERT INTO notifikasi (user_id, jenis, pesan, kunci_unik)
     SELECT user_id, jenis::jenis_notifikasi, pesan, kunci FROM (
     SELECT r.user_id, 'SIAP_DIAMBIL' AS jenis,
            left('Buku "' || b.judul || '" siap diambil sebelum ' ||
                 to_char(r.batas_ambil AT TIME ZONE 'Asia/Jakarta', 'DD-MM-YYYY HH24:MI') || ' WIB', 300) AS pesan,
            'SIAP_DIAMBIL:' || r.id AS kunci
       FROM reservasi r JOIN buku b ON b.id = r.buku_id
      WHERE r.status = 'SIAP_DIAMBIL' AND r.batas_ambil > now()
     UNION ALL
     SELECT r.user_id, 'RESERVASI_DIBATALKAN',
            left('Reservasi "' || b.judul || '" dibatalkan: ' || coalesce(r.alasan_batal, '-'), 300),
            'DIBATALKAN:' || r.id
       FROM reservasi r JOIN buku b ON b.id = r.buku_id
      WHERE r.status = 'DIBATALKAN' AND r.dibatalkan_oleh = 'SISTEM'
     ) x
     ON CONFLICT (kunci_unik) DO NOTHING
     RETURNING user_id, jenis, pesan`,
  );
  for (const n of baru) {
    await kirimPush(n.user_id, n.jenis === "SIAP_DIAMBIL" ? "Buku siap diambil" : "Reservasi dibatalkan", n.pesan);
  }
  return baru.length;
}

export async function daftarNotifikasi(userId: number) {
  return {
    data: await AppDataSource.query(
      `SELECT id, jenis, pesan, sudah_dibaca, dibuat_pada FROM notifikasi
        WHERE user_id = $1 ORDER BY dibuat_pada DESC, id DESC LIMIT 50`,
      [userId],
    ),
  };
}

export async function tandaiDibaca(userId: number, id: number): Promise<boolean> {
  const [baris] = await AppDataSource.query(
    `UPDATE notifikasi SET sudah_dibaca = true WHERE id = $1 AND user_id = $2 RETURNING id`,
    [id, userId],
  );
  return baris.length > 0;
}
