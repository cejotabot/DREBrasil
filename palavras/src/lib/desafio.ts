import { AJUSTES, GASTOS, RECEITA, TEXTO } from "./contas";

export type Conta = Record<string, number>;
export interface Pessoa { nome: string; conta: Conta }

/** Ordem fixa do link: não mudar, para links antigos continuarem valendo. */
export const ORDEM = ["inss", "juros", "repasses", "pessoal", "social", "outras", "saude", "educacao", "receita"];
export const IDS = [...GASTOS.map((g) => g.id), "receita"];
export const VALOR: Conta = { ...Object.fromEntries(GASTOS.map((g) => [g.id, g.v])), receita: RECEITA.v };
export const FAIXA = (id: string): [number, number] => (id === "receita" ? [50, 150] : [0, 150]);
export const inicio = (): Conta => Object.fromEntries(IDS.map((id) => [id, 100]));
export const faltaDe = (c: Conta) => Math.round(GASTOS.reduce((a, g) => a + (g.v * c[g.id]!) / 100, 0) - (RECEITA.v * c.receita!) / 100 - AJUSTES);

/** Quantas pessoas cabem no link, contando quem manda. */
const MAXIMO = 6;
/** Só letras, números e poucos sinais: o nome chega pelo endereço, então não dá para confiar nele. */
export const limparNome = (n: string) => n.normalize("NFC").replace(/[^\p{L}\p{N} '-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 14);

export function lerConta(t: string, sep: string): Conta | undefined {
  const c = t.split(sep).map((n) => (/^\d{1,3}$/.test(n) ? +n : NaN));
  if (c.length !== ORDEM.length || !c.every((n, i) => n >= FAIXA(ORDEM[i]!)[0] && n <= FAIXA(ORDEM[i]!)[1])) return;
  return Object.fromEntries(ORDEM.map((id, i) => [id, c[i]!]));
}
/** ?p=70-60-...~Ana&p=...~Beto, da proposta mais nova para a mais antiga. Aceita também o formato antigo, ?c=70,60,... */
export function lerLink(busca: string): Pessoa[] {
  const q = new URLSearchParams(busca), l: Pessoa[] = [];
  for (const p of q.getAll("p").slice(0, MAXIMO)) { const [c, ...n] = p.split("~"), conta = lerConta(c!, "-"); if (conta) l.push({ conta, nome: limparNome(n.join("")) || "Alguém" }); }
  const velho = !l.length && q.get("c") ? lerConta(q.get("c")!, ",") : undefined;
  return velho ? [{ conta: velho, nome: "Alguém" }] : l;
}
export function fazerLink(origem: string, eu: Pessoa, outros: Pessoa[]) {
  const q = new URLSearchParams();
  for (const p of [eu, ...outros].slice(0, MAXIMO)) q.append("p", `${ORDEM.map((id) => p.conta[id]).join("-")}~${p.nome === "Alguém" ? "" : p.nome}`);
  return `${origem}/jogo/?${q}`;
}

const muda = (c: Conta, id: string) => (VALOR[id]! * (c[id]! - 100)) / 100;
/** Do dinheiro que os dois mudaram, quanto foi para o mesmo lado. 100 é tudo igual. */
export function combina(a: Conta, b: Conta) {
  let igual = 0, tudo = 0;
  for (const id of IDS) { const x = muda(a, id), y = muda(b, id); if (x * y > 0) { igual += Math.min(Math.abs(x), Math.abs(y)); tudo += Math.max(Math.abs(x), Math.abs(y)); } else tudo += Math.abs(x) + Math.abs(y); }
  return tudo ? Math.round((igual / tudo) * 100) : 100;
}
/** A linha com a maior distância em reais entre as propostas. */
export function briga(l: Pessoa[]) {
  const d = IDS.map((id) => { const v = l.map((p) => muda(p.conta, id)); return { id, v: Math.max(...v) - Math.min(...v) }; }).sort((a, b) => b.v - a.v)[0]!;
  return d.v > 0 ? d.id : undefined;
}
export const acordo = (l: Pessoa[]) => ({
  cortes: GASTOS.filter((g) => l.every((p) => p.conta[g.id]! < 100)).map((g) => TEXTO[g.id]!.nome),
  intocados: GASTOS.filter((g) => l.every((p) => p.conta[g.id] === 100)).map((g) => TEXTO[g.id]!.nome),
});
/** O jeito de fechar, só pela divisão entre cortar e arrecadar. */
export function jeito(c: Conta) {
  const corte = GASTOS.reduce((a, g) => a - Math.min(0, muda(c, g.id)), 0), mais = Math.max(0, muda(c, "receita"));
  if (!corte && !mais) return "";
  const r = mais / (corte + mais);
  return r === 0 ? "só na tesoura" : r === 1 ? "só na arrecadação" : r < 0.35 ? "mais na tesoura" : r > 0.65 ? "mais na arrecadação" : "meio a meio";
}
export const juntar = (l: string[]) => (l.length < 2 ? (l[0] ?? "") : `${l.slice(0, -1).join(", ")} e ${l.at(-1)}`);
export const pcTexto = (n: number) => (n === 100 ? "igual" : n === 0 ? "zerou" : `${n > 100 ? "+" : "−"}${Math.abs(n - 100)}%`);
