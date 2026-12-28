import { Column, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Kategori } from "./kategori.entity";
import { Penerbit } from "./penerbit.entity";
import { Penulis } from "./penulis.entity";

@Entity("buku")
export class Buku {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 200 })
  judul: string;

  @Column({ type: "varchar", length: 20, unique: true, nullable: true })
  isbn: string | null;

  @Column({ type: "text", nullable: true })
  sinopsis: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  cover: string | null;

  @Column({ type: "int", nullable: true })
  penerbit_id: number | null;

  @ManyToOne(() => Penerbit, { nullable: true })
  @JoinColumn({ name: "penerbit_id" })
  penerbit: Penerbit | null;

  @Column({ type: "int" })
  kategori_id: number;

  @ManyToOne(() => Kategori)
  @JoinColumn({ name: "kategori_id" })
  kategori: Kategori;

  @ManyToMany(() => Penulis)
  @JoinTable({
    name: "buku_penulis",
    joinColumn: { name: "buku_id" },
    inverseJoinColumn: { name: "penulis_id" },
  })
  penulis: Penulis[];
}
