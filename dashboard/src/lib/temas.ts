/**
 * Os grupos em linguagem simples, dos dois lados: para onde foi (gastos) e de onde veio (receitas).
 * Calculados no build. O agrupamento é um rascunho para testar a tela: falta conferir item por item.
 * Só usar no servidor (.astro, .ts de rota): importa os JSON inteiros.
 */
import anos from "../../public/data/explorer/anos.json";
import receitas from "../../public/data/receitas/uniao.json";
import { ANO } from "./painel";

export interface Item { nome: string; valor: number }
export interface Tema {
  id: string; nome: string; curto: string; frase: string;
  valor: number; parte: number; variacao: number | null;
  /** Um valor por ano, em reais de ANO. */
  serie: number[];
  itens: Item[];
  /** Quem escolhe o destino: lei, dívida, governo, emendas (frações). Só nos gastos. */
  decide?: { lei: number; divida: number; governo: number; emendas: number };
  orgao?: string;
  pergunta: string;
}
export type Lado = "foi" | "veio";

export const ANOS = Array.from({ length: ANO - 2014 + 1 }, (_, i) => 2014 + i);
const fatores = (anos as { ipca: { fatores: Record<string, number> } }).ipca.fatores;
const corrigir = (v: number, a: number) => (v * fatores[String(a)]) / fatores[String(ANO)];

/* ---------- Para onde foi ---------- */

type Def = [id: string, nome: string, curto: string, frase: string, orgao?: string];
const GASTOS: Def[] = [
  ["inss", "Aposentadorias e pensões do INSS", "INSS", "Aposentadorias, pensões e auxílios pagos a quem contribuiu para o INSS.", "33000"],
  ["divida", "Dívida do governo", "Dívida", "Juros e devolução do dinheiro que o governo pegou emprestado em anos anteriores.", "25000"],
  ["repasses", "Estados e municípios", "Repasses", "Parte dos impostos que a União é obrigada a dividir com estados e prefeituras.", "25000"],
  ["saude", "Saúde", "Saúde", "SUS: hospitais, postos de saúde, remédios e vacinas.", "36000"],
  ["bolsa-familia", "Bolsa Família e auxílios", "Bolsa Família", "Dinheiro pago todo mês a famílias de baixa renda, mais auxílio gás e assistência social.", "55000"],
  ["emprestimos", "Empréstimos que o governo faz", "Empréstimos", "Crédito para empresas, produtores rurais e casa própria. Em geral, esse dinheiro deve voltar.", "25000"],
  ["servidores", "Aposentadoria de servidores e militares", "Servidores", "Aposentadorias e pensões de quem trabalhou para a União, civis e militares.", "46000"],
  ["bpc", "BPC, para idosos e pessoas com deficiência", "BPC", "Um salário mínimo por mês para idosos e pessoas com deficiência de baixa renda.", "55000"],
  ["educacao", "Educação", "Educação", "Universidades e institutos federais, merenda, bolsas e livros. Não inclui o que vai pelos repasses.", "26000"],
  ["trabalho", "Seguro-desemprego e abono", "Trabalho", "Seguro-desemprego e abono salarial para quem tem carteira assinada.", "40000"],
  ["defesa", "Defesa", "Defesa", "Exército, Marinha e Aeronáutica: salários, equipamentos e operação.", "52000"],
  ["resto", "Outras áreas do governo", "Outras áreas", "Agricultura, polícia, estradas, ciência, meio ambiente, cultura e a administração do governo."],
];
const BPC = new Set(["00IN", "00H5", "0573", "0575", "0561", "0565"]);
const APOSENTADOS = new Set(["0181", "0179", "214H"]);

type Linha = Record<string, string | number>;
function temaDoGasto(l: Linha): string {
  const { funcao: f, subfuncao: s, acao: a, gnd } = l;
  if (gnd === "2" || gnd === "6") return "divida";
  if (s === "845" || s === "847") return "repasses";
  if (APOSENTADOS.has(a as string) || s === "272") return "servidores";
  if (f === "09") return "inss";
  if (BPC.has(a as string)) return "bpc";
  if (f === "08") return "bolsa-familia";
  if (f === "10") return "saude";
  if (f === "12") return "educacao";
  if (gnd === "5") return "emprestimos";
  if (f === "11") return "trabalho";
  if (f === "05") return "defesa";
  return "resto";
}

/** Nomes simples para as ações do orçamento. O que não está aqui aparece com o nome oficial. */
const NOMES: Record<string, string> = {
  "00SJ": "Aposentadorias, pensões e auxílios", "009W": "Acerto com outros regimes de previdência", "00XK": "Devolução de descontos indevidos",
  "0045": "Fundo dos municípios (FPM)", "0044": "Fundo dos estados (FPE)", "0C33": "Educação básica (Fundeb)", "00SB": "Educação básica (Fundeb)",
  "0A53": "Royalties do petróleo", "0369": "Salário-educação", "0EC2": "Emendas Pix", "0547": "Compensação pela mineração", "0046": "Exportação (IPI)",
  "8585": "Hospitais e exames", "219A": "Postos de saúde", "4705": "Remédios de alto custo", "2E89": "Postos de saúde", "00UC": "Agentes comunitários de saúde",
  "2E90": "Hospitais e exames", "00UW": "Piso da enfermagem", "20YE": "Vacinas", "20AE": "Remédios básicos", "20YR": "Farmácia Popular",
  "8442": "Bolsa Família", "21DV": "Auxílio gás", "219E": "Assistência social nas cidades", "219F": "Assistência social nas cidades", "219G": "Assistência social nas cidades", "00US": "Gestão do Bolsa Família nas cidades", "2798": "Compra de alimentos da agricultura familiar",
  "0158": "Empresas, pelo BNDES", "00XO": "Exportadores", "00J4": "Projetos para o clima", "00XR": "Dívidas de produtores rurais", "00XF": "Casa própria (Minha Casa, Minha Vida)", "00AF": "Casa própria (Minha Casa, Minha Vida)",
  "0A37": "Tecnologia nas empresas", "0030": "Produtores do Norte, Nordeste e Centro-Oeste", "0031": "Produtores do Norte, Nordeste e Centro-Oeste", "0534": "Produtores do Norte, Nordeste e Centro-Oeste", "0029": "Produtores do Norte, Nordeste e Centro-Oeste", "0012": "Produtores de café", "00XY": "Compra de caminhões", "00X6": "Obras sociais",
  "0181": "Servidores civis", "0179": "Pensões de militares", "214H": "Militares da reserva e reformados",
  "00IN": "Pessoas com deficiência", "00H5": "Idosos",
  "00IG": "Financiamento estudantil (Fies)", "00PI": "Merenda escolar", "20RK": "Funcionamento das universidades", "0487": "Bolsas de pós-graduação", "20RL": "Funcionamento dos institutos federais", "00O0": "Bolsas para professores",
  "00H4": "Seguro-desemprego", "0581": "Abono salarial",
  "2867": "Salários dos militares", "20XV": "Controle do espaço aéreo", "14T7": "Tecnologia nuclear", "14T0": "Aviões de caça",
  "20TP": "Salários dos servidores", "09HB": "Salários dos servidores", "212B": "Benefícios e plano de saúde", "2004": "Benefícios e plano de saúde", "2000": "Despesas de funcionamento",
};
const AREAS: Record<string, string> = { "04": "Administração do governo", "20": "Agricultura", "06": "Segurança pública", "26": "Estradas e transporte", "19": "Ciência e tecnologia", "07": "Relações exteriores", "18": "Meio ambiente", "21": "Reforma agrária", "22": "Indústria", "15": "Cidades", "13": "Cultura", "14": "Direitos humanos", "24": "Comunicações", "25": "Energia", "28": "Indenizações e decisões da Justiça" };

interface Doc { colunas: string[]; dims: Record<string, Record<string, string>>; linhas: (string | number)[][] }
const docs = import.meta.glob<Doc>("../../public/data/explorer/2*.json", { eager: true, import: "default" });
const doc = (a: number) => docs[`../../public/data/explorer/${a}.json`];
const linhasDe = (a: number): Linha[] => {
  const { colunas, linhas } = doc(a);
  return linhas.map((l) => Object.fromEntries(colunas.map((c, i) => [c, l[i]]))).filter((l) => l.subfuncao !== "841" && l.subfuncao !== "842");
};
function itemDoGasto(tema: string, l: Linha): string {
  const d = doc(ANO).dims;
  if (tema === "divida") return l.acao === "0669" ? "Cobertura do resultado do Banco Central" : l.gnd === "2" ? "Juros" : "Pagamento de dívida antiga";
  if (tema === "resto") return AREAS[l.funcao as string] ?? d.funcao[l.funcao as string];
  return NOMES[l.acao as string] ?? d.acao[l.acao as string];
}

/* ---------- De onde veio ---------- */

const RECEITAS: Def[] = [
  ["imposto-de-renda", "Imposto de Renda", "Imposto de Renda", "Descontado do salário, pago por empresas e cobrado sobre aplicações financeiras."],
  ["emprestimos", "Empréstimos (dívida nova)", "Dívida nova", "Dinheiro que o governo pegou emprestado para fechar o ano. Terá que devolver com juros."],
  ["inss", "Contribuição para o INSS", "INSS", "Descontada do salário de quem tem carteira assinada e paga também pelas empresas."],
  ["consumo", "Cofins e PIS", "Cofins e PIS", "Cobrados das empresas sobre o que elas vendem. Você paga junto, no preço dos produtos."],
  ["produtos", "IPI, importação e IOF", "IPI e outros", "Impostos sobre produtos industrializados, compras do exterior, crédito e câmbio."],
  ["rendimentos", "Rendimento do dinheiro guardado", "Rendimentos", "O que rendeu o dinheiro do Tesouro no Banco Central e nos bancos."],
  ["lucro", "Contribuição sobre o lucro (CSLL)", "CSLL", "Paga pelas empresas sobre o lucro, além do Imposto de Renda."],
  ["petroleo", "Petróleo e mineração", "Petróleo", "Royalties e venda da parte da União no petróleo, mais a compensação da mineração."],
  ["estatais", "Lucro das estatais", "Estatais", "Dividendos e juros pagos à União por empresas como Petrobras e Banco do Brasil."],
  ["resto", "Outras receitas", "Outras", "Taxas, multas, serviços, venda de bens e devolução de empréstimos que a União fez."],
];
const nomeItem = receitas.dims.item as Record<string, string>;
function temaDaReceita(origem: string, item: string): string {
  if (origem === "credito") return "emprestimos";
  if (/^Imposto de renda/i.test(item)) return "imposto-de-renda";
  if (/\bINSS\b/.test(item)) return "inss";
  if (/^(Cofins|PIS)/i.test(item)) return "consumo";
  if (/CSLL/.test(item)) return "lucro";
  if (/^(IPI|IOF|Imposto de importação)/i.test(item)) return "produtos";
  if (/petróleo|miner/i.test(item)) return "petroleo";
  if (/estatais/i.test(item)) return "estatais";
  if (origem === "outras-capital" || /depósitos bancários/i.test(item)) return "rendimentos";
  return "resto";
}

/* ---------- Montagem ---------- */

const somaPor = <T,>(ls: T[], chave: (l: T) => string, valor: (l: T) => number) => {
  const g = new Map<string, number>();
  for (const l of ls) g.set(chave(l), (g.get(chave(l)) ?? 0) + valor(l));
  return g;
};
const ordenar = (g: Map<string, number>): Item[] => [...g].map(([nome, valor]) => ({ nome, valor })).filter((i) => i.valor > 0).sort((a, b) => b.valor - a.valor);
const LAI = "Com base na Lei de Acesso à Informação (Lei nº 12.527/2011), peço as seguintes informações.";

function montar(defs: Def[], porAno: Map<string, number>[], itens: (id: string) => Item[], decide?: (id: string) => Tema["decide"]): Tema[] {
  const total = [...porAno.at(-1)!.values()].reduce((a, b) => a + b, 0);
  return defs.map(([id, nome, curto, frase, orgao]) => {
    const serie = porAno.map((g, i) => corrigir(g.get(id) ?? 0, ANOS[i]));
    const valor = serie[serie.length - 1], antes = serie[serie.length - 2];
    return {
      id, nome, curto, frase, orgao, valor, serie, itens: itens(id), decide: decide?.(id),
      parte: valor / total, variacao: antes > 0 ? valor / antes - 1 : null,
      pergunta: `${LAI}\n\nAssunto: ${nome}, ${ANO}.\n\n1. Qual foi o valor total e como ele se divide por programa?\n2. Quais foram os maiores recebedores?\n3. Que resultados foram alcançados com esse dinheiro?`,
    };
  }).sort((a, b) => (a.id === "resto" ? 1 : b.id === "resto" ? -1 : b.valor - a.valor));
}

const atuais = linhasDe(ANO);
const tipos = (ls: Linha[]) => {
  const g = somaPor(ls, (l) => l.tipo as string, (l) => l.realizado as number);
  const t = [...g.values()].reduce((a, b) => a + b, 0) || 1, v = (k: string) => (g.get(k) ?? 0) / t;
  return { lei: v("obr") + v("sem"), divida: v("fin"), governo: v("esc"), emendas: v("eme") };
};
export const foi = montar(
  GASTOS, ANOS.map((a) => somaPor(linhasDe(a), temaDoGasto, (l) => l.realizado as number)),
  (id) => ordenar(somaPor(atuais.filter((l) => temaDoGasto(l) === id), (l) => itemDoGasto(id, l), (l) => l.realizado as number)),
  (id) => tipos(atuais.filter((l) => temaDoGasto(l) === id)),
);
export const decideTudo = tipos(atuais);

const c = Object.fromEntries(receitas.colunas.map((n, i) => [n, i]));
const receitasDe = (a: number) => (receitas.anos.find((x) => x.ano === a)!.linhas as (string | number)[][]).filter((l) => !l[c.refin]);
const chaveReceita = (l: (string | number)[]) => temaDaReceita(l[c.origem] as string, nomeItem[l[c.item] as string] ?? "");
export const veio = montar(
  RECEITAS, ANOS.map((a) => somaPor(receitasDe(a), chaveReceita, (l) => l[c.realizado] as number)),
  (id) => ordenar(somaPor(receitasDe(ANO).filter((l) => chaveReceita(l) === id), (l) => nomeItem[l[c.item] as string] ?? "Outros", (l) => l[c.realizado] as number)),
);

const total = (ts: Tema[]) => ts.reduce((t, x) => t + x.valor, 0);
export const totalFoi = total(foi), totalVeio = total(veio);
export const lados = { foi, veio };

/** Os `n` maiores itens e o resto somado, para mostrar no resumo. */
export const resumir = (itens: Item[], n: number): Item[] => {
  const resto = itens.slice(n).reduce((t, i) => t + i.valor, 0);
  return resto > 0 ? [...itens.slice(0, n), { nome: "Outros itens", valor: resto }] : itens;
};
