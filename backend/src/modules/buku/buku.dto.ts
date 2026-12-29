import { z } from "zod";

const angka = (maks?: number) => {
  const dasar = z.coerce.number({ message: "harus berupa angka" }).int("harus bilangan bulat").min(1, "minimal 1");
  return maks ? dasar.max(maks, `maksimal ${maks}`) : dasar;
};

export const daftarBukuDto = z.object({
  q: z
    .string()
    .trim()
    .max(100, "maksimal 100 karakter")
    .optional()
    .transform((v) => v || undefined),
  kategori: angka().optional(),
  halaman: angka().default(1),
  ukuran: angka(50).default(12),
});

export const ulasanBukuDto = z.object({
  halaman: angka().default(1),
  ukuran: angka(50).default(10),
});

export const idDto = z.object({ id: angka() });

export type DaftarBukuDto = z.infer<typeof daftarBukuDto>;
export type UlasanBukuDto = z.infer<typeof ulasanBukuDto>;
