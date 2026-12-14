import "reflect-metadata";
import "dotenv/config";
import express from "express";
import { AppDataSource } from "./data-source";

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

AppDataSource.initialize()
  .then(() => {
    console.log("Database tersambung");
    app.listen(port, () => {
      console.log(`Server berjalan di http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Gagal menyambung ke database:", err);
    process.exit(1);
  });