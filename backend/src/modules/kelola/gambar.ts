/** Kenali jenis gambar dari byte awalnya. null berarti bukan JPG, PNG, atau WEBP. */
export function jenisGambar(isi: Buffer): "jpg" | "png" | "webp" | null {
  if (isi.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (isi.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (isi.toString("ascii", 0, 4) === "RIFF" && isi.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}
