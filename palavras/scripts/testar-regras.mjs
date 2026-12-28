// node scripts/testar-regras.mjs
import assert from "node:assert/strict";
import { apurar, destaque, mudaConstituicao, passou, porCem, sortear, valorDaMaioria } from "../src/lib/maioria.ts";

const m = valorDaMaioria;
assert.equal(m([]), 100);
assert.equal(m([100, 100, 100]), 100, "ninguém mexeu");
assert.equal(m([50, 100, 100]), 100, "um terço cortou");
assert.equal(m([50, 80, 100]), 80, "dois terços cortaram; metade aceita 20%");
assert.equal(m([40, 70, 100, 100]), 70, "metade exata cortou");
assert.equal(m([130, 110, 100, 100]), 110, "metade exata aumentou");
assert.equal(m([50, 50, 150, 150]), 100, "empate entre cortar e aumentar");
assert.equal(m([0, 100, 150]), 100, "cada um para um lado");
const a = apurar([{ x: 50, y: 100 }, { x: 80, y: 120 }, { x: 100, y: 100 }]);
assert.deepEqual(a, { total: 3, conta: { x: 80, y: 100 }, contagem: { x: { cortou: 2, aumentou: 0, igual: 1 }, y: { cortou: 0, aumentou: 1, igual: 2 } } });

const c = (o) => ({ inss: 100, juros: 100, repasses: 100, pessoal: 100, social: 100, outras: 100, saude: 100, educacao: 100, receita: 100, ...o });
const comum = c({ juros: 50 }), pec = c({ saude: 90 });
assert.equal(mudaConstituicao(comum), false); assert.equal(mudaConstituicao(pec), true);
assert.equal(mudaConstituicao(c({ saude: 130 })), false, "aumentar não precisa de emenda");
assert.equal(passou({ sim: 5, nao: 5 }, comum), false, "50% cravado não passa");
assert.equal(passou({ sim: 6, nao: 5 }, comum), true);
assert.equal(passou({ sim: 6, nao: 4 }, pec), true, "60% cravado passa");
assert.equal(passou({ sim: 59, nao: 41 }, pec), false);
assert.equal(passou({ sim: 0, nao: 0 }, pec), false); assert.equal(passou({ sim: 0, nao: 0 }, comum), false);
assert.equal(porCem(1, 3), 33); assert.equal(porCem(0, 0), 0);

const l = [{ id: "a", votos: 9 }, { id: "b", votos: 0 }, { id: "c", votos: 2 }, { id: "d", votos: 2 }, { id: "minha", votos: 0 }];
const s = sortear(l, new Set(["minha"]));
assert.equal(s[0].id, "b"); assert.deepEqual(s.slice(1).map((p) => p.id).sort(), ["c", "d"]);
assert.equal(sortear(l, new Set(["a", "b", "c", "d", "minha"])).length, 0);
assert.equal(destaque([{ id: 1, urna: { sim: 29, nao: 0 } }, { id: 2, urna: { sim: 20, nao: 10 } }]).id, 2, "29 votos não bastam");
assert.equal(destaque([]), undefined);
console.log("regras ok");
