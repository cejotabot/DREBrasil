// As regras do jogo social. Sem importar nada em execução: o servidor e os testes usam o mesmo arquivo.
export type Conta = Record<string, number>;
export interface Contagem { cortou: number; aumentou: number; igual: number }
export interface Urna { sim: number; nao: number }
export interface Apuracao { total: number; conta: Conta; contagem: Record<string, Contagem> }

export const PARA_ABRIR = 100, VOTOS_RESULTADO = 10, VOTOS_DESTAQUE = 30;
/** O que a Constituição protege de corte: aprovar exige 3 de cada 5 votos. */
const PROTEGIDO = ["inss", "repasses", "pessoal", "saude", "educacao"];

/** O corte (ou aumento) que pelo menos metade das pessoas fez, daquele tamanho ou maior. Se não há, fica em 100. */
export function valorDaMaioria(valores: number[]) {
  if (!valores.length) return 100;
  const v = [...valores].sort((a, b) => a - b), k = Math.ceil(v.length / 2), corte = v[k - 1]!, alta = v[v.length - k]!;
  // Metade cortou e metade aumentou: não há maioria.
  if (corte < 100 && alta > 100) return 100;
  return corte < 100 ? corte : alta > 100 ? alta : 100;
}

export function apurar(contas: Conta[]): Apuracao {
  const ids = Object.keys(contas[0] ?? {}), conta: Conta = {}, contagem: Record<string, Contagem> = {};
  for (const id of ids) {
    const v = contas.map((c) => c[id]!);
    conta[id] = valorDaMaioria(v);
    contagem[id] = { cortou: v.filter((n) => n < 100).length, aumentou: v.filter((n) => n > 100).length, igual: v.filter((n) => n === 100).length };
  }
  return { total: contas.length, conta, contagem };
}

export const mudaConstituicao = (c: Conta) => PROTEGIDO.some((id) => c[id]! < 100);
export const votos = (u: Urna) => u.sim + u.nao;
/** Mais da metade; ou 60% quando mexe no que a Constituição protege. Em inteiros, para 60% cravado valer. */
export const passou = (u: Urna, c: Conta) => (mudaConstituicao(c) ? votos(u) > 0 && u.sim * 5 >= votos(u) * 3 : u.sim * 2 > votos(u));
export const porCem = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);

/** Três para votar: as com menos votos primeiro, sorteadas entre as empatadas. */
export function sortear<T extends { id: string; votos: number }>(todas: T[], ja: Set<string>, n = 3, acaso = Math.random): T[] {
  return todas.filter((p) => !ja.has(p.id)).map((p) => ({ p, s: acaso() })).sort((a, b) => a.p.votos - b.p.votos || a.s - b.s).slice(0, n).map((x) => x.p);
}
/** A mais aprovada entre as que têm votos suficientes. */
export function destaque<T extends { urna: Urna }>(todas: T[]): T | undefined {
  return todas.filter((p) => votos(p.urna) >= VOTOS_DESTAQUE).sort((a, b) => b.urna.sim / votos(b.urna) - a.urna.sim / votos(a.urna) || votos(b.urna) - votos(a.urna))[0];
}
