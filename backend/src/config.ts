import "dotenv/config";

function wajib(nama: string): string {
  const nilai = process.env[nama];
  if (!nilai) throw new Error(`Variabel lingkungan ${nama} belum diisi.`);
  return nilai;
}

const jwtSecret = wajib("JWT_SECRET");
if (jwtSecret.length < 32) throw new Error("JWT_SECRET minimal 32 karakter.");

export const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "8h",
  corsOrigin: (process.env.CORS_ORIGIN ?? "http://localhost:5173").split(","),
};
