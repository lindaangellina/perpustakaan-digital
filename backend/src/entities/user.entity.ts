import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";
import { RolePengguna } from "./enums";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 30, unique: true })
  nomor_induk: string;

  @Column({ type: "varchar", length: 100 })
  nama: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  kelas: string | null;

  @Column({ type: "enum", enum: RolePengguna, enumName: "role_pengguna" })
  role: RolePengguna;

  @Column({ type: "varchar", length: 100 })
  password_hash: string;

  @Column({ type: "boolean", default: true })
  wajib_ganti_password: boolean;

  @Column({ type: "boolean", default: true })
  aktif: boolean;

  @Column({ type: "int", default: 0 })
  gagal_login: number;

  @Column({ type: "timestamptz", nullable: true })
  terkunci_sampai: Date | null;

  @CreateDateColumn({ type: "timestamptz" })
  dibuat_pada: Date;
}
