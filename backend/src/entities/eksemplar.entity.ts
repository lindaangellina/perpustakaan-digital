import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Buku } from "./buku.entity";
import { Rak } from "./rak.entity";
import { StatusEksemplar } from "./enums";

@Entity("eksemplar")
export class Eksemplar {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  buku_id: number;

  @ManyToOne(() => Buku)
  @JoinColumn({ name: "buku_id" })
  buku: Buku;

  @Column({ type: "varchar", length: 30, unique: true })
  kode: string;

  @Column({ type: "int", nullable: true })
  rak_id: number | null;

  @ManyToOne(() => Rak, { nullable: true })
  @JoinColumn({ name: "rak_id" })
  rak: Rak | null;

  @Column({ type: "enum", enum: StatusEksemplar, enumName: "status_eksemplar", default: StatusEksemplar.TERSEDIA })
  status: StatusEksemplar;
}
