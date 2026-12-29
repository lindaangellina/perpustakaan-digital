import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { Denda } from "./denda.entity";
import { User } from "./user.entity";

@Entity("pembebasan_denda")
export class PembebasanDenda {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  denda_id: number;

  @OneToOne(() => Denda)
  @JoinColumn({ name: "denda_id" })
  denda: Denda;

  @Column({ type: "int" })
  admin_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "admin_id" })
  admin: User;

  @Column({ type: "int" })
  nominal: number;

  @Column({ type: "varchar", length: 300 })
  alasan: string;

  @CreateDateColumn({ type: "timestamptz" })
  waktu: Date;
}
