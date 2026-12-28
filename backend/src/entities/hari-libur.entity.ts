import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity("hari_libur")
export class HariLibur {
  @PrimaryColumn({ type: "date" })
  tanggal: string;

  @Column({ type: "varchar", length: 100, nullable: true })
  keterangan: string | null;
}
