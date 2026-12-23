/** Os indicadores da Visão geral, calculados no build sobre os JSON de public/data (ver scripts/baixar-dados.py). */
import atual from "../../public/data/explorer/2025.json";
import anterior from "../../public/data/explorer/2024.json";
import anos from "../../public/data/explorer/anos.json";
import contas from "../../public/data/federal/contas.json";
import regra from "../../public/data/federal/regra-fiscal.json";
import divida from "../../public/data/federal/divida.json";
import receitas from "../../public/data/receitas/uniao.json";
import ref from "../dados/referencia.json";

export const ANO = 2025;
/** Subfunções de rolagem da dívida: troca dívida velha por nova (mesma exclusão do Orçamento Brasileiro). */
const REFINANCIAMENTO = new Set(["841", "842"]);

interface Doc { colunas: string[]; dims: Record<string, Record<string, string>>; linhas: (string | number)[][] }

/** Total pago por uma dimensão, sem o refinanciamento. */
function pagoPor(doc: Doc, dim: "funcao" | "tipo") {
  const i = doc.colunas.indexOf(dim), v = doc.colunas.indexOf("realizado"), s = doc.colunas.indexOf("subfuncao");
  const grupos = new Map<string, number>();
  for (const l of doc.linhas) {
    if (REFINANCIAMENTO.has(l[s] as string)) continue;
    grupos.set(l[i] as string, (grupos.get(l[i] as string) ?? 0) + (l[v] as number));
  }
  return grupos;
}
const soma = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);

/** Quanto R$ 1 de 2024 vale em 2025, pelo IPCA publicado em anos.json. */
const fatores = (anos as { ipca: { fatores: Record<string, number> } }).ipca.fatores;
const inflacao = fatores[String(ANO - 1)] / fatores[String(ANO)];
const variacaoReal = (agora: number, antes: number) => (antes > 0 ? agora / (antes * inflacao) - 1 : null);

const funcoes = pagoPor(atual as Doc, "funcao"), funcoesAntes = pagoPor(anterior as Doc, "funcao");
export const despesa = soma(funcoes);
export const despesaVariacao = variacaoReal(despesa, soma(funcoesAntes))!;

const NOMES: Record<string, string> = { "28": "Dívida e transferências" };
const ordenadas = [...funcoes].sort((a, b) => b[1] - a[1]).map(([cod, valor]) => ({
  nome: NOMES[cod] ?? (atual as Doc).dims.funcao[cod], valor,
  variacao: variacaoReal(valor, funcoesAntes.get(cod) ?? 0),
}));
const resto = ordenadas.slice(8);
export const areas = [...ordenadas.slice(0, 8), { nome: `Outras ${resto.length} áreas`, valor: resto.reduce((t, a) => t + a.valor, 0), variacao: null }];

const tipos = pagoPor(atual as Doc, "tipo");
const TIPOS: [string, string][] = [["obr", "Obrigatória por lei"], ["esc", "Escolha do governo"], ["eme", "Emendas parlamentares"], ["fin", "Dívida (juros e amortização)"], ["sem", "Sem classificação"]];
export const porTipo = TIPOS.map(([cod, nome]) => ({ cod, nome, valor: tipos.get(cod) ?? 0 })).filter((t) => t.valor / despesa >= 0.0005);

const r = regra.anos.find((a) => a.ano === ANO)!;
/** O que conta para a meta: o resultado mais os descontos que a lei permite (R$ milhões). */
const paraAMeta = r.resultado! + r.descontos_total!;
export const meta = { valor: paraAMeta * 1e6, piso: r.faixa[0] * 1e6, descontos: r.descontos_total! * 1e6, cumprida: paraAMeta >= r.faixa[0] };
export const limite = { pago: ref.limite.pago_milhoes * 1e6, teto: r.limite * 1e6, uso: ref.limite.pago_milhoes / r.limite };

const i = contas.anos.indexOf(ANO);
export const resultado = { primario: contas.central.primario[i]!, nominal: contas.central.nominal[i]!, juros: contas.central.juros[i]! };
const dez = divida.meses.indexOf(`${ANO}-12`);
export const bruta = { ultimo: divida.dbgg_pib.at(-1)!, mes: divida.meses.at(-1)!, dezembro: divida.dbgg_pib[dez]! };
const col = (n: string) => receitas.colunas.indexOf(n);
const doAno = receitas.anos.find((a) => a.ano === ANO)!.linhas as (string | number)[][];
const semRefin = doAno.filter((l) => !l[col("refin")]);
const somar = (ls: (string | number)[][]) => ls.reduce((t, l) => t + (l[col("realizado")] as number), 0);
const emprestimos = somar(semRefin.filter((l) => l[col("origem")] === "credito"));
export const receita = { total: somar(semRefin) - emprestimos, divida: emprestimos };
export { ref };
