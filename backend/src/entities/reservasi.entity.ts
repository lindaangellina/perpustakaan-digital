import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Buku } from "./buku.entity";
import { Eksemplar } from "./eksemplar.entity";
import { PembatalReservasi, StatusReservasi } from "./enums";
import { User } from "./user.entity";

@Entity("reservasi")
@Index("IDX_reservasi_user_status", ["user_id", "status"])
@Index("IDX_reservasi_buku_status_dibuat", ["buku_id", "status", "dibuat_pada"])
@Index("UQ_reservasi_eksemplar_siap", ["eksemplar_id"], {
  unique: true,
  where: `"status" = 'SIAP_DIAMBIL'`,
})
@Index("UQ_reservasi_user_buku_aktif", ["user_id", "buku_id"], {
  unique: true,
  where: `"status" IN ('MENUNGGU', 'SIAP_DIAMBIL')`,
})
export class Reservasi {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  user_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ type: "int" })
  buku_id: number;

  @ManyToOne(() => Buku)
  @JoinColumn({ name: "buku_id" })
  buku: Buku;

  // Kosong saat MENUNGGU, terisi saat SIAP_DIAMBIL
  @Column({ type: "int", nullable: true })
  eksemplar_id: number | null;

  @ManyToOne(() => Eksemplar, { nullable: true })
  @JoinColumn({ name: "eksemplar_id" })
  eksemplar: Eksemplar | null;

  @Column({ type: "enum", enum: StatusReservasi, enumName: "status_reservasi" })
  status: StatusReservasi;

  @CreateDateColumn({ type: "timestamptz" })
  dibuat_pada: Date;

  @Column({ type: "timestamptz", nullable: true })
  batas_ambil: Date | null;

  @Column({ type: "enum", enum: PembatalReservasi, enumName: "pembatal_reservasi", nullable: true })
  dibatalkan_oleh: PembatalReservasi | null;

  @Column({ type: "varchar", length: 200, nullable: true })
  alasan_batal: string | null;
}