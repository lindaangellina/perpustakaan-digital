import "dotenv/config";

const BASE = process.env.UJI_BASE_URL ?? "http://localhost:3000";
const BUKU_ID = Number(process.env.UJI_BUKU_ID ?? 4); // Cantik Itu Luka: eksemplar hanya 1

async function login(nomor_induk: string): Promise<string> {
  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nomor_induk, password: process.env.SEED_PASSWORD }),
  });
  if (!res.ok) throw new Error(`Login ${nomor_induk} gagal (${res.status})`);
  return ((await res.json()) as { token: string }).token;
}

async function pesan(token: string) {
  const res = await fetch(`${BASE}/reservasi`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ buku_id: BUKU_ID }),
  });
  const data = (await res.json()) as { status?: string; kode?: string };
  return { http: res.status, status: data.status ?? data.kode };
}

async function main() {
  const [a, b] = await Promise.all([login("2024001"), login("2024002")]);
  const hasil = await Promise.all([pesan(a), pesan(b)]);
  console.log(hasil);
  const siap = hasil.filter((h) => h.status === "SIAP_DIAMBIL").length;
  const tunggu = hasil.filter((h) => h.status === "MENUNGGU").length;
  const lolos = siap === 1 && tunggu === 1;
  console.log(lolos ? "LOLOS: tepat satu SIAP_DIAMBIL dan satu MENUNGGU" : "GAGAL: hasil tidak sesuai harapan");
  process.exit(lolos ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});