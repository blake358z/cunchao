import {fileURLToPath} from "node:url";
import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const distDir = fileURLToPath(new URL("../apps/web/dist/",import.meta.url));
const adminDir = resolve(distDir, "admin");

mkdirSync(adminDir, { recursive: true });
copyFileSync(resolve(distDir, "index.html"), resolve(adminDir, "index.html"));
