import { z } from "zod";
import { StatusDenda, StatusPeminjaman, StatusReservasi } from "../../entities/enums";

const angka = (maks?: number) => {
  const dasar = z.coerce.number({ message: "harus berupa angka" }).int("harus bilangan bulat").min(1, "minimal 1");
  return maks ? dasar.max(maks, `maksimal ${maks}`) : dasar;
};

const halaman = { halaman: angka().default(1), ukuran: angka(50).default(10) };

export const halamanDto = z.object(halaman);
export const daftarReservasiDto = z.object({ ...halaman, status: z.enum(StatusReservasi).optional() });
export const daftarPeminjamanDto = z.object({ ...halaman, status: z.enum(StatusPeminjaman).optional() });
export const daftarDendaDto = z.object({ ...halaman, status: z.enum(StatusDenda).optional() });

export const ubahDendaDto = z
  .object({
    status: z.enum([StatusDenda.LUNAS, StatusDenda.DIBEBASKAN], { message: "harus LUNAS atau DIBEBASKAN" }),
    alasan: z.string().trim().max(300, "maksimal 300 karakter").optional(),
  })
  .refine((d) => d.status !== StatusDenda.DIBEBASKAN || !!d.alasan, {
    path: ["alasan"],
    message: "wajib diisi bila denda dibebaskan",
  });
export type UbahDendaDto = z.infer<typeof ubahDendaDto>;
