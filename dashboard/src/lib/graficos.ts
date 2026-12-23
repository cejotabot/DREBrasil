/** Séries e fatias dos gráficos, calculadas no build. Só usar no servidor (.astro): importa os JSON inteiros. */
import anos from "../../public/data/explorer/anos.json";
import receitas from "../../public/data/receitas/uniao.json";
import { ANO } from "./painel";

const fatores = (anos as { ipca: { fatores: Record<string, number> } }).ipca.fatores;
/** Leva um valor do ano `a` para reais de ANO. */
const corrigir = (v: number, a: number) => (v * fatores[String(a)]) / fatores[String(ANO)];
export const ANOS = Array.from({ length: ANO - 2014 + 1 }, (_, i) => 2014 + i);

const col = (n: string) => receitas.colunas.indexOf(n);
const porAno = ANOS.map((a) => {
  const linhas = (receitas.anos.find((x) => x.ano === a)!.linhas as (string | number)[][]).filter((l) => !l[col("refin")]);
  const g = new Map<string, number>();
  for (const l of linhas) g.set(l[col("origem")] as string, (g.get(l[col("origem")] as string) ?? 0) + (l[col("realizado")] as number));
  return g;
});
const total = (g: Map<string, number>) => [...g.values()].reduce((a, b) => a + b, 0);
export const emprestado = porAno.map((g, i) => corrigir(g.get("credito") ?? 0, ANOS[i]));
export const arrecadado = porAno.map((g, i) => corrigir(total(g), ANOS[i]) - emprestado[i]);

export interface Fatia { nome: string; valor: number }
