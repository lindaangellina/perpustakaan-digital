import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { JenisNotifikasi } from "./enums";
import { User } from "./user.entity";

@Entity("notifikasi")
export class Notifikasi {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  user_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ type: "enum", enum: JenisNotifikasi, enumName: "jenis_notifikasi" })
  jenis: JenisNotifikasi;

  @Column({ type: "varchar", length: 300 })
  pesan: string;

  @Column({ type: "boolean", default: false })
  sudah_dibaca: boolean;

  // Mencegah notifikasi ganda, misalnya "JATUH_TEMPO_H1:12:2026-12-24"
  @Column({ type: "varchar", length: 120, unique: true })
  kunci_unik: string;

  @CreateDateColumn({ type: "timestamptz" })
  dibuat_pada: Date;
}
