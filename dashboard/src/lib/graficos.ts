/** Séries e fatias dos gráficos, calculadas no build. Só usar no servidor (.astro): importa os JSON inteiros. */
import anos from "../../public/data/explorer/anos.json";
import receitas from "../../public/data/receitas/uniao.json";
import divida from "../../public/data/federal/divida.json";
import { ANO, areas, despesa } from "./painel";

const docs = import.meta.glob<{ colunas: string[]; linhas: (string | number)[][] }>("../../public/data/explorer/2*.json", { eager: true, import: "default" });
const fatores = (anos as { ipca: { fatores: Record<string, number> } }).ipca.fatores;
/** Leva um valor do ano `a` para reais de ANO. */
const corrigir = (v: number, a: number) => (v * fatores[String(a)]) / fatores[String(ANO)];
export const ANOS = Array.from({ length: ANO - 2014 + 1 }, (_, i) => 2014 + i);

export const pago = ANOS.map((a) => {
  const doc = docs[`../../public/data/explorer/${a}.json`];
  const v = doc.colunas.indexOf("realizado"), s = doc.colunas.indexOf("subfuncao");
  return corrigir(doc.linhas.reduce((t, l) => (l[s] === "841" || l[s] === "842" ? t : t + (l[v] as number)), 0), a);
});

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
/** As `n` maiores e o resto somado em "Outros". */
function maiores(itens: Fatia[], n = 5): Fatia[] {
  const o = [...itens].sort((a, b) => b.valor - a.valor);
  return [...o.slice(0, n), { nome: "Outros", valor: o.slice(n).reduce((t, x) => t + x.valor, 0) }];
}
const nomesOrigem = receitas.dims.origem as Record<string, string>;
const CURTOS: Record<string, string> = { credito: "Empréstimos (dívida nova)", patrimonial: "Rendimentos do patrimônio", "outras-capital": "Banco Central e outros" };
export const deOndeVeio = maiores([...porAno.at(-1)!].map(([cod, valor]) => ({ nome: CURTOS[cod] ?? nomesOrigem[cod], valor })));
export const paraOndeFoi = maiores(areas.filter((a) => !a.nome.startsWith("Outras ")).map((a) => ({ nome: a.nome, valor: a.valor })));
paraOndeFoi.at(-1)!.valor = despesa - paraOndeFoi.slice(0, -1).reduce((t, x) => t + x.valor, 0);

/** Dívida bruta em % do PIB, um ponto por dezembro. */
export const dividaAnual = ANOS.map((a) => divida.dbgg_pib[divida.meses.indexOf(`${a}-12`)]!);

/** Variação do último ano sobre o anterior. */
export const razao = (serie: number[]) => serie[serie.length - 1] / serie[serie.length - 2] - 1;
