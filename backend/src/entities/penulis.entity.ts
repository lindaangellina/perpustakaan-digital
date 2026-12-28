import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("penulis")
export class Penulis {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  nama: string;
}