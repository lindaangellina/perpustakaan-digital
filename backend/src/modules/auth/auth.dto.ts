import { z } from "zod";

export const loginDto = z.object({
  nomor_induk: z.string({ message: "wajib diisi" }).trim().min(1, "wajib diisi").max(30, "maksimal 30 karakter"),
  password: z.string({ message: "wajib diisi" }).min(1, "wajib diisi").max(72, "maksimal 72 karakter"),
});

export type LoginDto = z.infer<typeof loginDto>;
