import rtn from "../../../dre/src/dados/rtn.json";

export const p = rtn.periodos.find((p) => p.id === "2025")!;
const L = p.linhas as Record<string, { v: number }>;
export const v = (id: string) => Math.abs(L[id]!.v);
export const br = (n: number, c = 0) => n.toLocaleString("pt-BR", { minimumFractionDigits: c, maximumFractionDigits: c });
export const reais = (mi: number) => (mi >= 999500 ? `R$ ${br(mi / 1e6, 1)} tri` : `R$ ${br(mi / 1000)} bi`);
export const entrou = v("receita") + L.ajustes!.v;
export const falta = v("resultado");
export const seco = falta - v("juros");
export const GASTOS = [
  ["repasses", "Estados e cidades", "Parte dos impostos que o governo federal tem de dividir."],
  ["inss", "INSS", "Aposentadorias, pensões e auxílios."],
  ["pessoal", "Servidores", "Salários e aposentadorias, inclusive de quem trabalha em saúde e educação."],
  ["social", "Ajuda social", "Bolsa Família, BPC, seguro-desemprego e abono."],
  ["saude", "Saúde", "SUS, sem contar os salários."],
  ["educacao", "Educação", "Escolas, universidades e bolsas, sem contar os salários."],
  ["outras", "Outros", `Estradas, Defesa, Justiça e mais. Para os últimos ${reais(seco)}, já não tinha água.`],
] as const;
const soma = GASTOS.reduce((a, [id]) => a + v(id), 0);
if (Math.abs(soma - seco - entrou) > 1) throw new Error("a água não fecha");
export const vezes = p.divida.v / v("receita");
