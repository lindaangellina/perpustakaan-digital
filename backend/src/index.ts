import "reflect-metadata";
import cors from "cors";
import express from "express";
import { config } from "./config";
import { AppDataSource } from "./data-source";
import { penangananError, tidakDitemukan } from "./middleware/error-handler";
import { authRouter } from "./modules/auth/auth.routes";

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: "100kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/auth", authRouter);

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
