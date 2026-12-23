const nf = (d: number) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: d });

/** "R$ 4,9 tri", "R$ 241,2 bi" */
export function moeda(v: number): string {
  const a = Math.abs(v), s = v < 0 ? "−" : "";
  if (a >= 1e12) return `${s}R$ ${nf(2).format(a / 1e12)} tri`;
  if (a >= 1e9) return `${s}R$ ${nf(1).format(a / 1e9)} bi`;
  return `${s}R$ ${nf(0).format(a / 1e6)} mi`;
}
export const pct = (fracao: number, d = 1) => `${nf(d).format(fracao * 100)}%`;
export const num = (v: number, d = 1) => nf(d).format(v).replace("-", "−");
export const sinal = (fracao: number) => `${fracao >= 0 ? "+" : "−"}${pct(Math.abs(fracao))}`;
