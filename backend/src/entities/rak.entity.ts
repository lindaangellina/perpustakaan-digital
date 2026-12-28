import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("rak")
export class Rak {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 20, unique: true })
  kode: string;
}
