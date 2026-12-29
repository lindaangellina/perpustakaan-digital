import { Check, Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Buku } from "./buku.entity";
import { Peminjaman } from "./peminjaman.entity";
import { User } from "./user.entity";

@Entity("ulasan")
@Check(`"rating" BETWEEN 1 AND 5`)
export class Ulasan {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  peminjaman_id: number;

  @OneToOne(() => Peminjaman)
  @JoinColumn({ name: "peminjaman_id" })
  peminjaman: Peminjaman;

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

  @Column({ type: "smallint" })
  rating: number;

  @Column({ type: "varchar", length: 500, nullable: true })
  komentar: string | null;

  @Column({ type: "boolean", default: false })
  disembunyikan: boolean;

  @Column({ type: "varchar", length: 200, nullable: true })
  alasan_sembunyi: string | null;

  // Admin yang menyembunyikan
  @Column({ type: "int", nullable: true })
  admin_id: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: "admin_id" })
  admin: User | null;

  @CreateDateColumn({ type: "timestamptz" })
  dibuat_pada: Date;
}
