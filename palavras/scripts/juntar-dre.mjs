// Põe a DRE pronta (../dre/dist) dentro deste site, em /dre/.
import fs from "node:fs";
fs.rmSync("dist/dre", { recursive: true, force: true });
fs.cpSync("../dre/dist", "dist/dre", { recursive: true });
console.log("DRE em dist/dre");
