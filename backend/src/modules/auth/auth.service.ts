import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "../../config";
import { AppDataSource } from "../../data-source";
import { User } from "../../entities/user.entity";
import { AppError } from "../../errors";
import { LoginDto } from "./auth.dto";

const PESAN_GAGAL = "NIS/NIP atau password tidak sesuai";
const MAKS_GAGAL = 5;
const MENIT_KUNCI = 15;
// Hash palsu: supaya waktu respons sama walau nomor induk tidak ditemukan
const HASH_PALSU = bcrypt.hashSync("kata-sandi-palsu", 10);

function gagal(): never {
  throw new AppError(401, "LOGIN_GAGAL", PESAN_GAGAL);
}

export function ringkas(u: User) {
  return {
    id: u.id,
    nomor_induk: u.nomor_induk,
    nama: u.nama,
    kelas: u.kelas,
    role: u.role,
    wajib_ganti_password: u.wajib_ganti_password,
  };
}

export async function login(dto: LoginDto) {
  const repo = AppDataSource.getRepository(User);
  const user = await repo.findOneBy({ nomor_induk: dto.nomor_induk });

  if (!user) {
    await bcrypt.compare(dto.password, HASH_PALSU);
    return gagal();
  }

  const terkunci = user.terkunci_sampai !== null && user.terkunci_sampai > new Date();
  if (terkunci || !user.aktif) {
    await bcrypt.compare(dto.password, HASH_PALSU);
    return gagal();
  }

  const cocok = await bcrypt.compare(dto.password, user.password_hash);
  if (!cocok) {
    await repo.increment({ id: user.id }, "gagal_login", 1);
    const terbaru = await repo.findOneByOrFail({ id: user.id });
    if (terbaru.gagal_login >= MAKS_GAGAL) {
      await repo.update({ id: user.id }, { gagal_login: 0, terkunci_sampai: new Date(Date.now() + MENIT_KUNCI * 60_000) });
    }
    return gagal();
  }

  await repo.update({ id: user.id }, { gagal_login: 0, terkunci_sampai: null });

  const token = jwt.sign({ role: user.role }, config.jwtSecret, {
    subject: String(user.id),
    algorithm: "HS256",
    expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"],
  });

  return { token, pengguna: ringkas(user) };
}
