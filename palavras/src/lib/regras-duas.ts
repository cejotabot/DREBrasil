// As regras do "Qual das duas?". Sem importar nada em execução além das regras da cidade.
import { AREAS, embaralhar, type Cidade } from "./regras-cidade.ts";

export interface Par { a: number; op: [Cidade, Cidade]; certa: 0 | 1 }
/** Diferença mínima de posição entre as duas, para a resposta não depender de um detalhe. */
const FOLGA = 20, CONHECIDA = 400_000;

/** Cinco pares, um por área, sem repetir cidade. Uma das duas é sempre grande, para ser conhecida.
 *  Não escolhe pares "surpreendentes": o acaso mantém a relação real entre gasto e resultado. */
export function pares(l: Cidade[], semente: string): Par[] {
  const fila = embaralhar(l, `${semente}/duas`), usadas = new Set<number>();
  return AREAS.map((_, a) => {
    const serve = (c: Cidade) => !usadas.has(c.id) && c.r[a]! > 0;
    for (const x of fila) {
      if (!serve(x) || x.p < CONHECIDA) continue;
      const y = fila.find((c) => c !== x && serve(c) && Math.abs(c.g[a]! - x.g[a]!) >= FOLGA && Math.max(c.r[a]!, x.r[a]!) >= 1.2 * Math.min(c.r[a]!, x.r[a]!));
      if (!y) continue;
      usadas.add(x.id).add(y.id);
      const op: [Cidade, Cidade] = (x.id + y.id + a) % 2 ? [x, y] : [y, x];
      return { a, op, certa: op[0].g[a]! > op[1].g[a]! ? 0 : 1 };
    }
    throw Error("sem par");
  });
}
export const custo = (ps: Par[], r: number[]) => r.reduce((s, x, i) => s + ps[i]!.op[x]!.r[ps[i]!.a]!, 0);
/** Dá para acertar tudo sem estourar, com até R$ 100 de sobra. */
export const verbaDe = (ps: Par[]) => Math.ceil((custo(ps, ps.map((p) => p.certa)) + 1) / 100) * 100;
export const acertos = (ps: Par[], r: number[]) => r.filter((x, i) => x === ps[i]!.certa).length;
export const lerRespostas = (t: string | undefined) => (t && /^[01]{5}$/.test(t) ? [...t].map(Number) : undefined);

/** Em todos os pares de cidades do jogo, quantas vezes em cada 100 a que gasta mais vai melhor. */
export function gastarMaisAjuda(l: Cidade[], a: number) {
  let sim = 0, n = 0;
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const g = (l[i]!.r[a]! - l[j]!.r[a]!) , m = l[i]!.g[a]! - l[j]!.g[a]!;
    if (g && m) { n++; if (g > 0 === m > 0) sim++; }
  }
  return Math.round((sim / n) * 100);
}
