import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("kategori")
export class Kategori {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 60, unique: true })
  nama: string;
}