import "reflect-metadata";
import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { config } from "./config";
import { AppDataSource } from "./data-source";
import { penangananError, tidakDitemukan } from "./middleware/error-handler";
import { tanpaCache } from "./middleware/cache";
import { authRouter } from "./modules/auth/auth.routes";
import { bukuRouter } from "./modules/buku/buku.routes";
import { kategoriRouter } from "./modules/kategori/kategori.routes";
import { reservasiRouter } from "./modules/reservasi/reservasi.routes";
import { adminRouter, dendaRouter, peminjamanRouter } from "./modules/peminjaman/peminjaman.routes";
import { pasangFitur } from "./fitur";
import { openapi } from "./openapi";

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: "100kb" }));
pasangFitur(app);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/openapi.json", (_req, res) => {
  res.json(openapi);
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.use("/auth", tanpaCache, authRouter);
app.use("/buku", bukuRouter);
app.use("/kategori", kategoriRouter);
app.use("/reservasi", reservasiRouter);
app.use("/admin", adminRouter);
app.use("/peminjaman", peminjamanRouter);
app.use("/denda", dendaRouter);

app.use(tidakDitemukan);
app.use(penangananError);

AppDataSource.initialize()
  .then(() => {
    console.log("Database tersambung");
    app.listen(config.port, () => {
      console.log(`Server berjalan di http://localhost:${config.port}`);
    });
  })
  .catch((err) => {
    console.error("Gagal menyambung ke database:", err);
    process.exit(1);
  });
