/** A DRE do governo: as linhas, na ordem, com o nome simples, o nome numa empresa e a explicação. */
import dados from "../dados/rtn.json";

export type Id = "receita" | "repasses" | "liquida" | "inss" | "social" | "pessoal" | "saude" | "educacao" | "outras" | "primario" | "juros" | "ajustes" | "resultado";
export type Item = [nome: string, valor: number, variacao: number | null];
export interface Valor { v: number; var: number | null; itens: Item[] }
export interface Periodo { id: string; rotulo: string; contra: string; linhas: Record<Id, Valor>; divida: { mes: string; v: number } }
export interface Linha { id: Id; nome: string; curto: string; empresa: string; texto: string; total?: boolean; cor?: string }

export const { anos, historia } = dados as unknown as { anos: number[]; historia: Record<Id, number[]> };
export const periodos = (dados as unknown as { periodos: Periodo[] }).periodos;

export const LINHAS: Linha[] = [
  { id: "receita", nome: "Tudo o que entrou", curto: "Entrou", empresa: "Receita bruta", total: true, texto: "Impostos, contribuições, royalties e lucros de estatais. Dinheiro emprestado não entra aqui, porque não é receita." },
  { id: "repasses", nome: "Repasses a estados e municípios", curto: "Repasses", empresa: "Deduções da receita", cor: "var(--c1)", texto: "Parte dos impostos que a União arrecada, mas é obrigada a dividir com estados e prefeituras." },
  { id: "liquida", nome: "O que ficou com a União", curto: "Ficou", empresa: "Receita líquida", total: true, texto: "O dinheiro que o governo federal tem para pagar as próprias contas." },
  { id: "inss", nome: "Aposentadorias do INSS", curto: "INSS", empresa: "Despesa", cor: "var(--c2)", texto: "Aposentadorias, pensões e auxílios pagos pelo INSS. A contribuição descontada dos salários está em “Tudo o que entrou”." },
  { id: "social", nome: "Benefícios sociais", curto: "Benefícios", empresa: "Despesa", cor: "var(--c3)", texto: "Bolsa Família, BPC, seguro-desemprego e abono salarial, pagos direto às pessoas." },
  { id: "pessoal", nome: "Servidores", curto: "Servidores", empresa: "Folha de pagamento", cor: "var(--c4)", texto: "Salários, aposentadorias e pensões de civis e militares. Inclui médicos, professores e policiais federais." },
  { id: "saude", nome: "Saúde", curto: "Saúde", empresa: "Despesa", cor: "var(--c5)", texto: "SUS: hospitais, postos, remédios e vacinas. Os salários dos servidores da saúde estão na linha Servidores." },
  { id: "educacao", nome: "Educação", curto: "Educação", empresa: "Despesa", cor: "var(--c6)", texto: "Fundeb, universidades, institutos federais e merenda. Os salários dos professores federais estão na linha Servidores." },
  { id: "outras", nome: "Todo o resto", curto: "Resto", empresa: "Outras despesas", cor: "var(--c7)", texto: "Dívidas perdidas na Justiça, subsídios, estradas, defesa, ciência e a administração do governo." },
  { id: "primario", nome: "Resultado antes dos juros", curto: "Antes dos juros", empresa: "Resultado operacional", total: true, texto: "O que sobra ou falta antes de pagar os juros. O governo chama de resultado primário." },
  { id: "juros", nome: "Juros da dívida", curto: "Juros", empresa: "Despesa financeira", cor: "var(--c8)", texto: "O custo do que o governo deve, menos o que ele recebe de juros. Conta o juro do período, mesmo o que ainda não foi pago." },
  { id: "ajustes", nome: "Ajustes de cálculo", curto: "Ajustes", empresa: "Ajustes", texto: "Diferença pequena entre a conta do Tesouro e a do Banco Central, que mede a dívida." },
  { id: "resultado", nome: "Resultado final", curto: "Resultado", empresa: "Lucro ou prejuízo", total: true, texto: "O que sobrou ou faltou depois de tudo. Quando falta, vira dívida." },
];
export const linha = (id: Id) => LINHAS.find((l) => l.id === id)!;
/** Destinos do dinheiro, do repasse aos juros. */
export const DESTINOS: Id[] = ["repasses", "inss", "social", "pessoal", "saude", "educacao", "outras", "juros"];

const nf = (d: number, fixo = false) => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: d, minimumFractionDigits: fixo ? d : 0 });
const menos = (s: string) => s.replace("-", "−");
/** De R$ milhões para "R$ 2,9 tri" ou "R$ 950,6 bi". */
export const moeda = (v: number) => {
  const a = Math.abs(v), s = v < 0 ? "−" : "";
  return a >= 1e6 ? `${s}R$\u00a0${nf(2).format(a / 1e6)}\u00a0tri` : a >= 1e3 ? `${s}R$\u00a0${nf(1).format(a / 1e3)}\u00a0bi` : `${s}R$\u00a0${nf(0).format(a)}\u00a0mi`;
};
/** Em R$ bilhões, com uma casa, para as colunas. */
export const bi = (v: number) => menos(nf(1, true).format(Math.abs(v) < 50 ? 0 : v / 1e3));
export const cem = (v: number, base: number) => menos(nf(1, true).format((v / base) * 100));
export const variacao = (f: number | null) => (f === null ? "–" : Math.abs(f) < 0.0005 ? "0,0%" : `${f > 0 ? "+" : "−"}${nf(1, true).format(Math.abs(f) * 100)}%`);
export const vezes = (v: number) => nf(1, true).format(v);

/** Onde a barra de cada linha começa e termina na cascata. */
export function cascata(p: Periodo): Record<Id, [de: number, ate: number]> {
  const out = {} as Record<Id, [number, number]>;
  let saldo = 0;
  for (const l of LINHAS) {
    const v = p.linhas[l.id].v;
    if (l.total) { out[l.id] = [0, v]; saldo = v; } else { out[l.id] = [saldo, saldo + v]; saldo += v; }
  }
  return out;
}
