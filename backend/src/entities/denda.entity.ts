import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { StatusDenda } from "./enums";
import { Peminjaman } from "./peminjaman.entity";
import { User } from "./user.entity";

@Entity("denda")
@Check(`"nominal" > 0`)
export class Denda {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  peminjaman_id: number;

  @OneToOne(() => Peminjaman)
  @JoinColumn({ name: "peminjaman_id" })
  peminjaman: Peminjaman;

  @Column({ type: "int" })
  hari_terlambat: number;

  // Salinan tarif saat denda dihitung (rupiah)
  @Column({ type: "int" })
  tarif_per_hari: number;

  @Column({ type: "int" })
  nominal: number;

  @Column({ type: "enum", enum: StatusDenda, enumName: "status_denda", default: StatusDenda.BELUM_LUNAS })
  status: StatusDenda;

  @CreateDateColumn({ type: "timestamptz" })
  dibuat_pada: Date;

  @Column({ type: "timestamptz", nullable: true })
  lunas_pada: Date | null;

  @Column({ type: "int", nullable: true })
  lunas_oleh_id: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "lunas_oleh_id" })
  lunas_oleh: User | null;
}
