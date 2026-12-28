import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { User } from "./user.entity";

@Entity("langganan_push")
export class LanggananPush {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "int" })
  user_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ type: "text", unique: true })
  endpoint: string;

  @Column({ type: "varchar", length: 200 })
  p256dh: string;

  @Column({ type: "varchar", length: 100 })
  auth: string;

  @CreateDateColumn({ type: "timestamptz" })
  dibuat_pada: Date;
}
