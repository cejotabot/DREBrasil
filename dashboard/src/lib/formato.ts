const nf = (d: number) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: d });

/** "R$ 4,9 tri", "R$ 241,2 bi" */
export function moeda(v: number): string {
  const a = Math.abs(v), s = v < 0 ? "−" : "";
  if (a >= 1e12) return `${s}R$ ${nf(2).format(a / 1e12)} tri`;
  if (a >= 1e9) return `${s}R$ ${nf(1).format(a / 1e9)} bi`;
  return `${s}R$ ${nf(0).format(a / 1e6)} mi`;
}
export const pct = (fracao: number, d = 1) => `${nf(d).format(fracao * 100)}%`;
export const num = (v: number, d = 1) => nf(d).format(v).replace("-", "−");
export const sinal = (fracao: number) => `${fracao >= 0 ? "+" : "−"}${pct(Math.abs(fracao))}`;

export type Unidade = "total" | "cem";
const centavos = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** O mesmo valor de dois jeitos: no ano inteiro ou em cada R$ 100 do total. */
export function quantia(v: number, u: Unidade, total: number): string {
  if (u === "total") return moeda(v);
  const r = (v / total) * 100;
  return r > 0 && r < 0.005 ? "< R$ 0,01" : `R$ ${centavos.format(r)}`;
}
/** "R$ 27": quanto de cada R$ 100, sem os centavos, para títulos e para a nota. */
export const deCem = (fracao: number) => `R$ ${nf(0).format(fracao * 100)}`;
