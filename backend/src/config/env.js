import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const candidatosEnv = [
  path.resolve(__dirname, "../../.env"),
  path.resolve(__dirname, "../.env")
];

for (const caminhoEnv of candidatosEnv) {
  if (fs.existsSync(caminhoEnv)) {
    dotenv.config({ path: caminhoEnv });
  }
}
