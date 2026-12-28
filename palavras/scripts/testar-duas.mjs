// node scripts/testar-duas.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { darNotas } from "../src/lib/regras-cidade.ts";
import * as d from "../src/lib/regras-duas.ts";
const C = darNotas(JSON.parse(fs.readFileSync(new URL("../src/dados/cidades.json", import.meta.url))));
assert.deepEqual(d.pares(C, "x"), d.pares(C, "x")); assert.notDeepEqual(d.pares(C, "x"), d.pares(C, "y"));
const N = 1500, cara = [0, 0, 0, 0, 0], lado = [0, 0], n = {}, verbas = []; let estoura = 0;
for (let i = 0; i < N; i++) {
  const ps = d.pares(C, `t${i}`); assert.equal(ps.length, 5); assert.equal(new Set(ps.flatMap((p) => p.op.map((c) => c.id))).size, 10, "sem repetir cidade");
  const menosEhMelhor = [false, true, true, false, false];
  ps.forEach((p, a) => {
    const [x, y] = p.op, melhor = p.op[p.certa], pior = p.op[1 - p.certa];
    assert.equal(p.a, a); assert(menosEhMelhor[a] ? melhor.m[a] < pior.m[a] : melhor.m[a] > pior.m[a], "a certa é a de melhor resultado oficial");
    assert(x.p >= 4e5 || y.p >= 4e5); assert(x.r[a] > 0 && y.r[a] > 0); lado[p.certa]++; if (melhor.r[a] > pior.r[a]) cara[a]++;
    for (const c of p.op) n[c.n] = (n[c.n] ?? 0) + 1;
  });
  const certas = ps.map((p) => p.certa), caras = ps.map((p) => (p.op[0].r[p.a] > p.op[1].r[p.a] ? 0 : 1)), v = d.verbaDe(ps);
  assert.equal(d.acertos(ps, certas), 5); assert.equal(d.acertos(ps, certas.map((x) => 1 - x)), 0); assert(d.custo(ps, certas) < v && v - d.custo(ps, certas) <= 100); if (d.custo(ps, caras) > v) estoura++; verbas.push(v);
}
assert.deepEqual(d.lerRespostas("01101"), [0, 1, 1, 0, 1]); for (const t of ["0110", "01102", "<b>01", undefined]) assert.equal(d.lerRespostas(t), undefined);
assert(Math.abs(lado[0] / (lado[0] + lado[1]) - 0.5) < 0.05, "a certa não fica sempre do mesmo lado");
const top = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 4);
console.log(`duas ok. A mais cara é a certa em (%): ${cara.map((x) => Math.round(x / N * 100)).join(" ")}; em todos os pares: ${[0, 1, 2, 3, 4].map((a) => d.gastarMaisAjuda(C, a)).join(" ")}. Escolher sempre a cara estoura em ${Math.round(estoura / N * 100)}%. Verba ${Math.min(...verbas)} a ${Math.max(...verbas)}. Mais vistas: ${top.map((x) => x[0] + " " + Math.round(x[1] / N * 100) + "%").join(", ")}`);
