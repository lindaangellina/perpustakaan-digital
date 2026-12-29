import { MigrationInterface, QueryRunner } from "typeorm";

export class SkemaAwal1798504628879 implements MigrationInterface {
    name = 'SkemaAwal1798504628879'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "kategori" ("id" SERIAL NOT NULL, "nama" character varying(60) NOT NULL, CONSTRAINT "UQ_6d1c3117906193847ef459e14a7" UNIQUE ("nama"), CONSTRAINT "PK_06a98d8feabd77edd2f8cb69090" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "penerbit" ("id" SERIAL NOT NULL, "nama" character varying(100) NOT NULL, CONSTRAINT "PK_e3e42446191265d7ed2e979a7c9" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "penulis" ("id" SERIAL NOT NULL, "nama" character varying(100) NOT NULL, CONSTRAINT "PK_104d7d31f2055cb2be0be5050aa" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "buku" ("id" SERIAL NOT NULL, "judul" character varying(200) NOT NULL, "isbn" character varying(20), "sinopsis" text, "cover" character varying(255), "penerbit_id" integer, "kategori_id" integer NOT NULL, CONSTRAINT "UQ_aaea5195741a76b6902f838033d" UNIQUE ("isbn"), CONSTRAINT "PK_cb4aed4ed1c8a34dcbea46cfd83" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "rak" ("id" SERIAL NOT NULL, "kode" character varying(20) NOT NULL, CONSTRAINT "UQ_258052c00a83f9eda28f62e5b04" UNIQUE ("kode"), CONSTRAINT "PK_0ef9c499d01c695ba10e3746ba0" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."status_eksemplar" AS ENUM('TERSEDIA', 'DIRESERVASI', 'DIPINJAM', 'RUSAK')`);
        await queryRunner.query(`CREATE TABLE "eksemplar" ("id" SERIAL NOT NULL, "buku_id" integer NOT NULL, "kode" character varying(30) NOT NULL, "rak_id" integer, "status" "public"."status_eksemplar" NOT NULL DEFAULT 'TERSEDIA', CONSTRAINT "UQ_a0e02cbe3328fdf61702580e087" UNIQUE ("kode"), CONSTRAINT "PK_d64145c8ca04079155ca6c6b495" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."role_pengguna" AS ENUM('ADMIN', 'SISWA')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "nomor_induk" character varying(30) NOT NULL, "nama" character varying(100) NOT NULL, "kelas" character varying(20), "role" "public"."role_pengguna" NOT NULL, "password_hash" character varying(100) NOT NULL, "wajib_ganti_password" boolean NOT NULL DEFAULT true, "aktif" boolean NOT NULL DEFAULT true, "gagal_login" integer NOT NULL DEFAULT '0', "terkunci_sampai" TIMESTAMP WITH TIME ZONE, "dibuat_pada" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_7f0dafc0c8190e5a565bd926312" UNIQUE ("nomor_induk"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."status_reservasi" AS ENUM('MENUNGGU', 'SIAP_DIAMBIL', 'DIPINJAM', 'DIBATALKAN', 'KEDALUWARSA')`);
        await queryRunner.query(`CREATE TYPE "public"."pembatal_reservasi" AS ENUM('SISWA', 'SISTEM')`);
        await queryRunner.query(`CREATE TABLE "reservasi" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "buku_id" integer NOT NULL, "eksemplar_id" integer, "status" "public"."status_reservasi" NOT NULL, "dibuat_pada" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "batas_ambil" TIMESTAMP WITH TIME ZONE, "dibatalkan_oleh" "public"."pembatal_reservasi", "alasan_batal" character varying(200), CONSTRAINT "PK_ff15c3a3fbd23ef7779aff85f0a" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_reservasi_user_buku_aktif" ON "reservasi"  ("user_id", "buku_id") WHERE "status" IN ('MENUNGGU', 'SIAP_DIAMBIL')`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_reservasi_eksemplar_siap" ON "reservasi"  ("eksemplar_id") WHERE "status" = 'SIAP_DIAMBIL'`);
        await queryRunner.query(`CREATE INDEX "IDX_reservasi_buku_status_dibuat" ON "reservasi"  ("buku_id", "status", "dibuat_pada") `);
        await queryRunner.query(`CREATE INDEX "IDX_reservasi_user_status" ON "reservasi"  ("user_id", "status") `);
        await queryRunner.query(`CREATE TYPE "public"."status_peminjaman" AS ENUM('DIPINJAM', 'DIKEMBALIKAN')`);
        await queryRunner.query(`CREATE TABLE "peminjaman" ("id" SERIAL NOT NULL, "reservasi_id" integer NOT NULL, "user_id" integer NOT NULL, "eksemplar_id" integer NOT NULL, "admin_id" integer NOT NULL, "tgl_pinjam" TIMESTAMP WITH TIME ZONE NOT NULL, "jatuh_tempo" date NOT NULL, "tgl_kembali" TIMESTAMP WITH TIME ZONE, "admin_kembali_id" integer, "status" "public"."status_peminjaman" NOT NULL DEFAULT 'DIPINJAM', CONSTRAINT "REL_88d97e688f9298f24f0bdd1aa8" UNIQUE ("reservasi_id"), CONSTRAINT "PK_82922de8110e788d5408c70d700" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."status_denda" AS ENUM('BELUM_LUNAS', 'LUNAS', 'DIBEBASKAN')`);
        await queryRunner.query(`CREATE TABLE "denda" ("id" SERIAL NOT NULL, "peminjaman_id" integer NOT NULL, "hari_terlambat" integer NOT NULL, "tarif_per_hari" integer NOT NULL, "nominal" integer NOT NULL, "status" "public"."status_denda" NOT NULL DEFAULT 'BELUM_LUNAS', "dibuat_pada" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "lunas_pada" TIMESTAMP WITH TIME ZONE, "lunas_oleh_id" integer, CONSTRAINT "REL_abc4dbdfc232ba5d5ddc907906" UNIQUE ("peminjaman_id"), CONSTRAINT "CHK_a34dba761af238449a6ab9ac71" CHECK ("nominal" > 0), CONSTRAINT "PK_24c42d7322c66817e0f43b94de8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "hari_libur" ("tanggal" date NOT NULL, "keterangan" character varying(100), CONSTRAINT "PK_a28f11a4c5f1975d4deb356885f" PRIMARY KEY ("tanggal"))`);
        await queryRunner.query(`CREATE TABLE "langganan_push" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "endpoint" text NOT NULL, "p256dh" character varying(200) NOT NULL, "auth" character varying(100) NOT NULL, "dibuat_pada" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_e940022d3124ab75b0fea54abca" UNIQUE ("endpoint"), CONSTRAINT "PK_5834d58f7d97d39d65aafa5a336" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."jenis_notifikasi" AS ENUM('SIAP_DIAMBIL', 'JATUH_TEMPO_H1', 'JATUH_TEMPO', 'TERLAMBAT', 'RESERVASI_DIBATALKAN')`);
        await queryRunner.query(`CREATE TABLE "notifikasi" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "jenis" "public"."jenis_notifikasi" NOT NULL, "pesan" character varying(300) NOT NULL, "sudah_dibaca" boolean NOT NULL DEFAULT false, "kunci_unik" character varying(120) NOT NULL, "dibuat_pada" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_ca6f79f1c36c95669256cc559de" UNIQUE ("kunci_unik"), CONSTRAINT "PK_6360ae6fe339a3ecbae422325f4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "pembebasan_denda" ("id" SERIAL NOT NULL, "denda_id" integer NOT NULL, "admin_id" integer NOT NULL, "nominal" integer NOT NULL, "alasan" character varying(300) NOT NULL, "waktu" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "REL_94f0d4422617a48fe3f9612384" UNIQUE ("denda_id"), CONSTRAINT "PK_b746c99439f5e88e6fa0ae703be" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "ulasan" ("id" SERIAL NOT NULL, "peminjaman_id" integer NOT NULL, "user_id" integer NOT NULL, "buku_id" integer NOT NULL, "rating" smallint NOT NULL, "komentar" character varying(500), "disembunyikan" boolean NOT NULL DEFAULT false, "alasan_sembunyi" character varying(200), "admin_id" integer, "dibuat_pada" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "REL_e77c49072914c622cf9e51d389" UNIQUE ("peminjaman_id"), CONSTRAINT "CHK_e5c1a470b6e609f43122a44cb8" CHECK ("rating" BETWEEN 1 AND 5), CONSTRAINT "PK_80ab25d887d66d088dcffb34478" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "buku_penulis" ("buku_id" integer NOT NULL, "penulis_id" integer NOT NULL, CONSTRAINT "PK_fd7e3d1f20225a90f0867709b49" PRIMARY KEY ("buku_id", "penulis_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_35c4b5fe6dcf22e1e845dfdb44" ON "buku_penulis"  ("buku_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_c081627316f35ebf637acf17e3" ON "buku_penulis"  ("penulis_id") `);
        await queryRunner.query(`ALTER TABLE "buku" ADD CONSTRAINT "FK_df3fc3e28b96f60fe906339b68e" FOREIGN KEY ("penerbit_id") REFERENCES "penerbit"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "buku" ADD CONSTRAINT "FK_48947294024ccaa75d7dbc89720" FOREIGN KEY ("kategori_id") REFERENCES "kategori"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "eksemplar" ADD CONSTRAINT "FK_3eaa74a48d444e6740376e59140" FOREIGN KEY ("buku_id") REFERENCES "buku"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "eksemplar" ADD CONSTRAINT "FK_be56ee567c5b3eb420a2f6a6954" FOREIGN KEY ("rak_id") REFERENCES "rak"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reservasi" ADD CONSTRAINT "FK_3d4eca4cde2dd167491b23df4b8" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reservasi" ADD CONSTRAINT "FK_0bb020789714ddf0743417e1ffa" FOREIGN KEY ("buku_id") REFERENCES "buku"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reservasi" ADD CONSTRAINT "FK_e878f0bf87a628b8970c18116c2" FOREIGN KEY ("eksemplar_id") REFERENCES "eksemplar"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "peminjaman" ADD CONSTRAINT "FK_88d97e688f9298f24f0bdd1aa85" FOREIGN KEY ("reservasi_id") REFERENCES "reservasi"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "peminjaman" ADD CONSTRAINT "FK_3852847273cddc463b485424bbc" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "peminjaman" ADD CONSTRAINT "FK_fc411aa75f9063474254cc920c5" FOREIGN KEY ("eksemplar_id") REFERENCES "eksemplar"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "peminjaman" ADD CONSTRAINT "FK_14fe4de4af0a4f34fc129883567" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "peminjaman" ADD CONSTRAINT "FK_b416f7cab672fa8a90786cf9698" FOREIGN KEY ("admin_kembali_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "denda" ADD CONSTRAINT "FK_abc4dbdfc232ba5d5ddc9079066" FOREIGN KEY ("peminjaman_id") REFERENCES "peminjaman"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "denda" ADD CONSTRAINT "FK_e4482e4f6f6038c65062173457e" FOREIGN KEY ("lunas_oleh_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "langganan_push" ADD CONSTRAINT "FK_54ee379c957c6304857a71471bb" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "notifikasi" ADD CONSTRAINT "FK_35edae679b7f2db05703f99d614" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pembebasan_denda" ADD CONSTRAINT "FK_94f0d4422617a48fe3f96123849" FOREIGN KEY ("denda_id") REFERENCES "denda"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pembebasan_denda" ADD CONSTRAINT "FK_0d467923b108e728100f30ee3e5" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ulasan" ADD CONSTRAINT "FK_e77c49072914c622cf9e51d3898" FOREIGN KEY ("peminjaman_id") REFERENCES "peminjaman"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ulasan" ADD CONSTRAINT "FK_a58e87f57fc5a8f5ca08268f2c1" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ulasan" ADD CONSTRAINT "FK_7c472eec4f18a271a614fcc8198" FOREIGN KEY ("buku_id") REFERENCES "buku"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "ulasan" ADD CONSTRAINT "FK_cc81dee3ebaf29ca4f16699e357" FOREIGN KEY ("admin_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "buku_penulis" ADD CONSTRAINT "FK_35c4b5fe6dcf22e1e845dfdb447" FOREIGN KEY ("buku_id") REFERENCES "buku"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "buku_penulis" ADD CONSTRAINT "FK_c081627316f35ebf637acf17e34" FOREIGN KEY ("penulis_id") REFERENCES "penulis"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "buku_penulis" DROP CONSTRAINT "FK_c081627316f35ebf637acf17e34"`);
        await queryRunner.query(`ALTER TABLE "buku_penulis" DROP CONSTRAINT "FK_35c4b5fe6dcf22e1e845dfdb447"`);
        await queryRunner.query(`ALTER TABLE "ulasan" DROP CONSTRAINT "FK_cc81dee3ebaf29ca4f16699e357"`);
        await queryRunner.query(`ALTER TABLE "ulasan" DROP CONSTRAINT "FK_7c472eec4f18a271a614fcc8198"`);
        await queryRunner.query(`ALTER TABLE "ulasan" DROP CONSTRAINT "FK_a58e87f57fc5a8f5ca08268f2c1"`);
        await queryRunner.query(`ALTER TABLE "ulasan" DROP CONSTRAINT "FK_e77c49072914c622cf9e51d3898"`);
        await queryRunner.query(`ALTER TABLE "pembebasan_denda" DROP CONSTRAINT "FK_0d467923b108e728100f30ee3e5"`);
        await queryRunner.query(`ALTER TABLE "pembebasan_denda" DROP CONSTRAINT "FK_94f0d4422617a48fe3f96123849"`);
        await queryRunner.query(`ALTER TABLE "notifikasi" DROP CONSTRAINT "FK_35edae679b7f2db05703f99d614"`);
        await queryRunner.query(`ALTER TABLE "langganan_push" DROP CONSTRAINT "FK_54ee379c957c6304857a71471bb"`);
        await queryRunner.query(`ALTER TABLE "denda" DROP CONSTRAINT "FK_e4482e4f6f6038c65062173457e"`);
        await queryRunner.query(`ALTER TABLE "denda" DROP CONSTRAINT "FK_abc4dbdfc232ba5d5ddc9079066"`);
        await queryRunner.query(`ALTER TABLE "peminjaman" DROP CONSTRAINT "FK_b416f7cab672fa8a90786cf9698"`);
        await queryRunner.query(`ALTER TABLE "peminjaman" DROP CONSTRAINT "FK_14fe4de4af0a4f34fc129883567"`);
        await queryRunner.query(`ALTER TABLE "peminjaman" DROP CONSTRAINT "FK_fc411aa75f9063474254cc920c5"`);
        await queryRunner.query(`ALTER TABLE "peminjaman" DROP CONSTRAINT "FK_3852847273cddc463b485424bbc"`);
        await queryRunner.query(`ALTER TABLE "peminjaman" DROP CONSTRAINT "FK_88d97e688f9298f24f0bdd1aa85"`);
        await queryRunner.query(`ALTER TABLE "reservasi" DROP CONSTRAINT "FK_e878f0bf87a628b8970c18116c2"`);
        await queryRunner.query(`ALTER TABLE "reservasi" DROP CONSTRAINT "FK_0bb020789714ddf0743417e1ffa"`);
        await queryRunner.query(`ALTER TABLE "reservasi" DROP CONSTRAINT "FK_3d4eca4cde2dd167491b23df4b8"`);
        await queryRunner.query(`ALTER TABLE "eksemplar" DROP CONSTRAINT "FK_be56ee567c5b3eb420a2f6a6954"`);
        await queryRunner.query(`ALTER TABLE "eksemplar" DROP CONSTRAINT "FK_3eaa74a48d444e6740376e59140"`);
        await queryRunner.query(`ALTER TABLE "buku" DROP CONSTRAINT "FK_48947294024ccaa75d7dbc89720"`);
        await queryRunner.query(`ALTER TABLE "buku" DROP CONSTRAINT "FK_df3fc3e28b96f60fe906339b68e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c081627316f35ebf637acf17e3"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_35c4b5fe6dcf22e1e845dfdb44"`);
        await queryRunner.query(`DROP TABLE "buku_penulis"`);
        await queryRunner.query(`DROP TABLE "ulasan"`);
        await queryRunner.query(`DROP TABLE "pembebasan_denda"`);
        await queryRunner.query(`DROP TABLE "notifikasi"`);
        await queryRunner.query(`DROP TYPE "public"."jenis_notifikasi"`);
        await queryRunner.query(`DROP TABLE "langganan_push"`);
        await queryRunner.query(`DROP TABLE "hari_libur"`);
        await queryRunner.query(`DROP TABLE "denda"`);
        await queryRunner.query(`DROP TYPE "public"."status_denda"`);
        await queryRunner.query(`DROP TABLE "peminjaman"`);
        await queryRunner.query(`DROP TYPE "public"."status_peminjaman"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_reservasi_user_status"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_reservasi_buku_status_dibuat"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_reservasi_eksemplar_siap"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_reservasi_user_buku_aktif"`);
        await queryRunner.query(`DROP TABLE "reservasi"`);
        await queryRunner.query(`DROP TYPE "public"."pembatal_reservasi"`);
        await queryRunner.query(`DROP TYPE "public"."status_reservasi"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."role_pengguna"`);
        await queryRunner.query(`DROP TABLE "eksemplar"`);
        await queryRunner.query(`DROP TYPE "public"."status_eksemplar"`);
        await queryRunner.query(`DROP TABLE "rak"`);
        await queryRunner.query(`DROP TABLE "buku"`);
        await queryRunner.query(`DROP TABLE "penulis"`);
        await queryRunner.query(`DROP TABLE "penerbit"`);
        await queryRunner.query(`DROP TABLE "kategori"`);
    }

}
