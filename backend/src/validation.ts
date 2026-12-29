import { z } from "zod";
import { AppError } from "./errors";

export function validasi<T extends z.ZodType>(skema: T, data: unknown): z.infer<T> {
  const hasil = skema.safeParse(data ?? {});
  if (!hasil.success) {
    const kolom: Record<string, string> = {};
    for (const isu of hasil.error.issues) {
      const nama = isu.path.join(".") || "_";
      if (!(nama in kolom)) kolom[nama] = isu.message;
    }
    throw new AppError(422, "VALIDASI_GAGAL", "Data tidak valid", kolom);
  }
  return hasil.data;
}
