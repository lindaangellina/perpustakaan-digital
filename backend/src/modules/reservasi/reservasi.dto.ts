import { z } from "zod";

export const buatReservasiDto = z.object({
  buku_id: z.number({ message: "wajib diisi dan berupa angka" }).int("harus bilangan bulat").min(1, "minimal 1"),
});

const angka = (maks?: number) => {
  const dasar = z.coerce.number({ message: "harus berupa angka" }).int("harus bilangan bulat").min(1, "minimal 1");
  return maks ? dasar.max(maks, `maksimal ${maks}`) : dasar;
};

export const daftarSayaDto = z.object({
  halaman: angka().default(1),
  ukuran: angka(50).default(10),
});

export type DaftarSayaDto = z.infer<typeof daftarSayaDto>;
