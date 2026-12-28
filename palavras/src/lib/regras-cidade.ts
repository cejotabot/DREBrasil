// As regras do "Monte sua cidade". Sem importar nada em execução, para o teste usar o mesmo arquivo.
/** m: medida oficial de cada área; r: gasto por morador; g: nota de 0 a 100. Sempre na ordem de AREAS. */
export interface Cidade { id: number; n: string; uf: string; u: string; p: number; m: number[]; r: number[]; g: number[] }
export type Montada = (Cidade | null)[];

export const AREAS = ["educacao", "saude", "seguranca", "agua", "contas"] as const;
/** Em mortes de bebês e homicídios, menos é melhor. */
const MAIOR_MELHOR = [true, false, false, true, true];
export const VERBA = 3500, TROCAS = 3, RIVAIS = 5, MAXIMO = 500;
/** De que faixa da tabela sai cada rival (0 é a cidade com menos pontos, 1 é a com mais). */
const FAIXAS = [[0.05, 0.25], [0.3, 0.5], [0.55, 0.7], [0.75, 0.87], [0.9, 0.98]] as const;

/** A nota é a posição na fila: 80 quer dizer que a cidade supera 80 de cada 100 cidades do jogo. */
export function darNotas(l: Omit<Cidade, "g">[]): Cidade[] {
  const n = l.length;
  return l.map((c) => ({ ...c, g: c.m.map((x, a) => {
    let pior = 0, igual = -1;
    for (const o of l) { const y = o.m[a]!; if (y === x) igual++; else if (MAIOR_MELHOR[a] ? y < x : y > x) pior++; }
    return n < 2 ? 0 : Math.round(((pior + igual / 2) / (n - 1)) * 100);
  }) }));
}

/** Sorteio que se repete com a mesma semente: é o que deixa o desafio igual para todo mundo. */
export function dado(semente: string) {
  let h = 2166136261; for (let i = 0; i < semente.length; i++) h = Math.imul(h ^ semente.charCodeAt(i), 16777619);
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function embaralhar<T>(l: T[], semente: string): T[] {
  const r = dado(semente), v = [...l];
  for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j]!, v[i]!]; }
  return v;
}
const soma = (v: number[]) => v.reduce((a, b) => a + b, 0);
export function adversarios(l: Cidade[], semente: string): Cidade[] {
  const r = dado(`${semente}/adversarios`), v = [...l].sort((a, b) => soma(a.g) - soma(b.g) || a.id - b.id);
  return FAIXAS.map(([de, ate]) => v[Math.min(v.length - 1, Math.floor((de + r() * (ate - de)) * v.length))]!);
}

export const notas = (m: Montada) => m.map((c, a) => c?.g[a] ?? 0);
export const gasto = (m: Montada) => soma(m.map((c, a) => c?.r[a] ?? 0));
/** Os pontos da cidade: a soma das 5 notas. Área vazia vale zero. */
export const pontos = (m: Montada) => soma(notas(m));
export const pontosDe = (c: Cidade) => soma(c.g);
/** De quantas rivais eu ganho; empate vale para mim. Como elas vêm em ordem, são sempre as primeiras. 5 é campeã. */
export const vitorias = (m: Montada, adv: Cidade[]) => adv.filter((o) => pontos(m) >= pontosDe(o)).length;

export const semente = (t: string | null) => (t && /^[a-z0-9-]{1,12}$/.test(t) ? t : undefined);
export const escrever = (m: Montada) => m.map((c) => c?.id ?? 0).join("-");
/** Lê a cidade de quem desafiou. Recusa o que o jogo não deixaria montar. */
export function lerMontada(t: string, l: Cidade[]): Montada | undefined {
  const p = t.split("-"); if (p.length !== AREAS.length || !p.every((x) => /^(0|\d{7})$/.test(x))) return;
  const m = p.map((x) => (x === "0" ? null : l.find((c) => c.id === +x)));
  if (m.includes(undefined)) return;
  const ok = m as Montada, ids = ok.filter(Boolean).map((c) => c!.id);
  return gasto(ok) <= VERBA && new Set(ids).size === ids.length ? ok : undefined;
}
