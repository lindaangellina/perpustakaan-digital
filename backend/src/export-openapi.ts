import fs from "node:fs";
import path from "node:path";
import { openapi } from "./openapi";

const tujuan = path.resolve(__dirname, "../../docs/api/openapi.json");
fs.mkdirSync(path.dirname(tujuan), { recursive: true });
fs.writeFileSync(tujuan, JSON.stringify(openapi, null, 2) + "\n", "utf8");
console.log(`OpenAPI disimpan ke ${tujuan}`);
