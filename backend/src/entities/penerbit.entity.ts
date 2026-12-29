import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("penerbit")
export class Penerbit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  nama: string;
}