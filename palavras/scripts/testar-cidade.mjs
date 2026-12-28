// node scripts/testar-cidade.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import * as r from "../src/lib/regras-cidade.ts";
const cruas = JSON.parse(fs.readFileSync(new URL("../src/dados/cidades.json", import.meta.url))), C = r.darNotas(cruas);
const mini = (id, m) => ({ id, n: `c${id}`, uf: "X", u: "", p: 1, m, r: [0, 0, 0, 0, 0] });
const t = r.darNotas([mini(1, [5, 10, 10, 50, 0]), mini(2, [6, 5, 5, 50, 1]), mini(3, [7, 1, 1, 90, 2])]);
assert.deepEqual(t.map((c) => c.g), [[0, 0, 0, 25, 0], [50, 50, 50, 25, 50], [100, 100, 100, 100, 100]], "menos mortes e homicídios é melhor; empate divide");
assert(C.every((c) => c.g.length === 5 && c.g.every((n) => n >= 0 && n <= 100) && c.r.every((n) => Number.isInteger(n) && n >= 0)));
assert.deepEqual(r.embaralhar(C, "abc"), r.embaralhar(C, "abc")); assert.notDeepEqual(r.embaralhar(C, "abc"), r.embaralhar(C, "abd")); assert.equal(new Set(r.embaralhar(C, "abc")).size, C.length);
const media = (c) => c.g.reduce((a, b) => a + b, 0);
for (let i = 0; i < 200; i++) { const v = r.adversarios(C, `s${i}`).map(media); assert(v.every((x, k) => !k || x >= v[k - 1]), "adversários cada vez mais fortes"); }
const [a, b, c] = t, nada = [null, null, null, null, null];
assert.equal(r.pontos([c, null, b, null, null]), 150); assert.equal(r.pontos(nada), 0); assert.equal(r.pontosDe(c), 500);
assert.equal(r.vitorias(nada, [b, c]), 0); assert.equal(r.vitorias([b, b, b, b, b], [a, b, c]), 2, "empate vale para mim"); assert.equal(r.vitorias([c, c, c, c, c], [a, b, c]), 3);
const barata = [...C].sort((x, y) => x.r[0] - y.r[0])[0], m = [barata, null, null, null, null];
assert.deepEqual(r.lerMontada(r.escrever(m), C), m);
const cara = [...C].sort((x, y) => y.r[0] - x.r[0])[0];
assert.equal(r.lerMontada(`${cara.id}-0-0-0-0`, C), undefined, "passou da verba"); assert.equal(r.lerMontada("9999999-0-0-0-0", C), undefined); assert.equal(r.lerMontada("0-0-0", C), undefined); assert.equal(r.lerMontada("<b>-0-0-0-0", C), undefined);
assert.equal(r.lerMontada(`${barata.id}-${barata.id}-0-0-0`, C), undefined, "mesma cidade duas vezes");
assert.equal(r.semente("2026-12-28"), "2026-12-28"); assert.equal(r.semente("<x>"), undefined); assert.equal(r.semente(null), undefined);
// Quem joga bem é campeão às vezes; quem escolhe sem olhar, quase nunca.
const joga = (s, bem) => { const f = r.embaralhar(C, s), R = r.dado(s + "x"); let m = [null, null, null, null, null], livre = [0, 1, 2, 3, 4], t = 3, v = 0;
  while (livre.length) { const c = f[v++], cabe = livre.filter((a) => c.r[a] <= r.VERBA - r.gasto(m)); if (!cabe.length) { if (t) t--; else livre.pop(); continue; }
    const a = bem ? cabe.reduce((x, y) => (c.g[y] > c.g[x] ? y : x)) : cabe[Math.floor(R() * cabe.length)]; if (bem && t && c.g[a] < 55) { t--; continue; } m[a] = c; livre = livre.filter((x) => x !== a); }
  assert(r.gasto(m) <= r.VERBA); return r.vitorias(m, r.adversarios(C, s)); };
const conta = (bem) => { const n = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 3000; i++) n[joga(`p${i}`, bem)]++; return n.map((x) => Math.round(x / 3) / 10); }, B = conta(true), M = conta(false);
console.log(`cidade ok: ${C.length} cidades. Rivais vencidas de 0 a 5, em %: jogando bem ${B.join(" ")} | sem olhar ${M.join(" ")}`); assert(B[5] > 8 && B[5] < 25 && M[5] < 3 && B[0] < 5);
