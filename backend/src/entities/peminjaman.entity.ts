import { Column, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Eksemplar } from "./eksemplar.entity";
import { StatusPeminjaman } from "./enums";
import { Reservasi } from "./reservasi.entity";
import { User } from "./user.entity";

@Entity("peminjaman")
export class Peminjaman {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  reservasi_id: number;

  @OneToOne(() => Reservasi)
  @JoinColumn({ name: "reservasi_id" })
  reservasi: Reservasi;

  @Column({ type: "int" })
  user_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ type: "int" })
  eksemplar_id: number;

  @ManyToOne(() => Eksemplar)
  @JoinColumn({ name: "eksemplar_id" })
  eksemplar: Eksemplar;

  // Admin yang menyerahkan
  @Column({ type: "int" })
  admin_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "admin_id" })
  admin: User;

  @Column({ type: "timestamptz" })
  tgl_pinjam: Date;

  // Tipe date dibaca sebagai string "2026-12-28"
  @Column({ type: "date" })
  jatuh_tempo: string;

  @Column({ type: "timestamptz", nullable: true })
  tgl_kembali: Date | null;

  // Admin yang menerima pengembalian
  @Column({ type: "int", nullable: true })
  admin_kembali_id: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "admin_kembali_id" })
  admin_kembali: User | null;

  @Column({ type: "enum", enum: StatusPeminjaman, enumName: "status_peminjaman", default: StatusPeminjaman.DIPINJAM })
  status: StatusPeminjaman;
}
