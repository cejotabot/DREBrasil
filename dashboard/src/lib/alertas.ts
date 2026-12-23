/**
 * Alertas, equipes e as fichas, calculados no build. Cada alerta sai de uma regra fixa, escrita na tela:
 * pede explicação, não acusa. Só usar no servidor (.astro): importa os JSON inteiros.
 */
import atual from "../../public/data/explorer/2025.json";
import anterior from "../../public/data/explorer/2024.json";
import { moeda, num, pct } from "./formato";
import { ANO, bruta, limite, meta, ref } from "./painel";
import anos from "../../public/data/explorer/anos.json";
import divida from "../../public/data/federal/divida.json";
import ppa from "../dados/ppa2024.json";

export interface Alerta {
  id: string; titulo: string; numero: string; regra: string;
  fonte: { nome: string; url: string }; ver?: string; pergunta: string;
}

const LAI = "Com base na Lei de Acesso à Informação (Lei nº 12.527/2011), peço as seguintes informações.";
const pedido = (fato: string, perguntas: string[], url: string) =>
  `${LAI}\n\n${fato}\n\n${perguntas.map((p, i) => `${i + 1}. ${p}`).join("\n")}\n\nFonte do dado: ${url}`;

type Situacao = "cumprida" | "quase" | "nao" | "duvidosa" | "sem-dado";
interface MetaPpa { meta: string; indicador: string; percentual: boolean; alvo: number | null; feito: number | null; menorMelhor: boolean; situacao: string; motivo: string }

interface Doc { colunas: string[]; dims: Record<string, Record<string, string>>; linhas: (string | number)[][] }
const REFIN = new Set(["841", "842"]);
const fatores = (anos as { ipca: { fatores: Record<string, number> } }).ipca.fatores;
const inflacao = fatores[String(ANO - 1)] / fatores[String(ANO)];

function somar(doc: Doc, dim: string, orgao?: string) {
  const i = (n: string) => doc.colunas.indexOf(n);
  const g = new Map<string, { pago: number; autorizado: number; empenhado: number }>();
  for (const l of doc.linhas) {
    if (REFIN.has(l[i("subfuncao")] as string) || (orgao && l[i("orgao")] !== orgao)) continue;
    const k = l[i(dim)] as string;
    const t = g.get(k) ?? { pago: 0, autorizado: 0, empenhado: 0 };
    t.pago += l[i("realizado")] as number; t.autorizado += l[i("atualizado")] as number; t.empenhado += l[i("empenhado")] as number;
    g.set(k, t);
  }
  return g;
}

const DADOS = "https://orcamentobrasileiro.com.br/explorer";
/** Abaixo disto, pede explicação. Só para quem teve ao menos R$ 1 bilhão autorizado. */
const POUCO = 0.5, MINIMO_AUTORIZADO = 1e9;

const escreve = (v: number | null, percentual: boolean) => (v === null ? "—" : `${num(v, 2)}${percentual ? "%" : ""}`);

/** Metas do PPA de um órgão, prontas para a tela. */
export function metasDe(orgao: string) {
  const o = (ppa.orgaos as Record<string, { nome: string; metas: MetaPpa[] }>)[orgao];
  return (o?.metas ?? []).map((m) => {
    const alvo = (m.menorMelhor ? "no máximo " : "") + escreve(m.alvo, m.percentual);
    const feito = escreve(m.feito, m.percentual);
    return {
      nome: m.meta, indicador: m.indicador, zero: m.feito === 0 && m.situacao === "nao", situacao: m.situacao as Situacao, alvo, feito,
      motivo: /^(n[aã]o h[aá] restri|outras$)/i.test(m.motivo) ? "" : m.motivo,
      pergunta: pedido(
        `No monitoramento do PPA ${ppa.ano}, ${o.nome} tinha a meta "${m.meta}" (indicador: ${m.indicador}). Previsto para ${ppa.ano}: ${alvo}. Alcançado: ${feito}.`,
        ["Quais os motivos para a meta não ter sido alcançada?", "Que medidas foram tomadas, com quais prazos e responsáveis?", `Qual o resultado dessa meta em ${ANO}?`],
        ppa.url),
    };
  });
}
export type MetaTela = ReturnType<typeof metasDe>[number];

/** Conta só o que dá para julgar: ficam fora as metas sem dado e as não verificáveis. */
export function placar(metas: MetaTela[]) {
  const conta = (s: Situacao) => metas.filter((m) => m.situacao === s).length;
  const cumpridas = conta("cumprida"), quase = conta("quase"), nao = conta("nao");
  return { cumpridas, quase, nao, avaliadas: cumpridas + quase + nao, fora: conta("duvidosa") + conta("sem-dado") };
}

const todas = Object.keys(ppa.orgaos).flatMap(metasDe);
const geral = placar(todas);
const porOrgao = somar(atual as Doc, "orgao"), antes = somar(anterior as Doc, "orgao");
export const equipes = [...porOrgao]
  .filter(([, t]) => t.autorizado >= MINIMO_AUTORIZADO)
  .map(([cod, t]) => {
    const a = antes.get(cod)?.pago ?? 0;
    return {
      cod, nome: (atual as Doc).dims.orgao[cod], ...t, uso: t.pago / t.autorizado, metas: placar(metasDe(cod)),
      variacao: a > 0 ? t.pago / (a * inflacao) - 1 : null, atencao: t.pago / t.autorizado < POUCO,
    };
  })
  .sort((a, b) => b.autorizado - a.autorizado);
export type Equipe = (typeof equipes)[number];

const fracos = equipes.filter((e) => e.atencao);
const dez = (a: number) => divida.dbgg_pib[divida.meses.indexOf(`${a}-12`)]!;

export const alertas: Alerta[] = [
  {
    id: "metas", titulo: `Metas de ${ppa.ano} não cumpridas`, numero: `${geral.nao} de ${geral.avaliadas}`,
    regra: `Metas do PPA com resultado mais de 5% distante do previsto. Outras ${geral.fora} não dá para julgar.`,
    fonte: { nome: "Monitoramento do PPA, Ministério do Planejamento", url: ppa.url }, ver: "#metas",
    pergunta: pedido(
      `No monitoramento do PPA ${ppa.ano}, ${geral.nao} de ${geral.avaliadas} metas com dado comparável ficaram mais de 5% distantes do previsto.`,
      ["Quais foram as metas, por órgão, e os motivos?", "Que correções foram feitas no plano?", `Quando será publicado o resultado de ${ANO}?`], ppa.url),
  },
  {
    id: "obras", titulo: "Obras federais paradas", numero: num(ref.obras.paradas, 0),
    regra: `Obras marcadas como paralisadas em ${ref.obras.quando}. Número publicado pela imprensa.`, fonte: { nome: "Imprensa, com dados do TCU", url: ref.obras.url },
    pergunta: pedido(
      `Em ${ref.obras.quando}, foi noticiado que ${num(ref.obras.paradas, 0)} de ${num(ref.obras.acompanhadas, 0)} obras com recursos federais estavam paralisadas.`,
      ["Qual a lista atual dessas obras, com local, valor já pago e motivo da paralisação?", "Qual o prazo previsto para retomar ou encerrar cada uma?"], ref.obras.url),
  },
  {
    id: "uso", titulo: "Ministérios e órgãos que pagaram menos da metade", numero: `${fracos.length}`,
    regra: `Pagaram menos de ${pct(POUCO, 0)} do autorizado em ${ANO} (só quem tinha ao menos ${moeda(MINIMO_AUTORIZADO)}).`, fonte: { nome: "Portal da Transparência, via Orçamento Brasileiro", url: DADOS }, ver: "#equipes",
    pergunta: pedido(
      `Em ${ANO}, estes órgãos pagaram menos de metade do orçamento autorizado:\n${fracos.map((e) => `- ${e.nome}: ${pct(e.uso, 0)} de ${moeda(e.autorizado)}`).join("\n")}`,
      ["Quais os motivos da baixa execução em cada um?", "Quanto do valor não pago foi empenhado e ficou para os anos seguintes?"], DADOS),
  },
  ...(dez(ANO) > dez(ANO - 1) ? [{
    id: "divida", titulo: "A dívida cresceu mais que a economia", numero: `${num(dez(ANO))}% do PIB`,
    regra: `Dívida bruta em relação ao PIB subiu de dezembro de ${ANO - 1} (${num(dez(ANO - 1))}%) a dezembro de ${ANO}. Hoje: ${num(bruta.ultimo)}%.`,
    fonte: { nome: "Banco Central", url: "https://orcamentobrasileiro.com.br/divida" }, ver: "/tema/foi/divida",
    pergunta: pedido(
      `A dívida bruta do governo geral passou de ${num(dez(ANO - 1))}% para ${num(dez(ANO))}% do PIB entre dezembro de ${ANO - 1} e dezembro de ${ANO}.`,
      ["Quais fatores explicam o aumento e quanto cada um pesou?", "Qual a trajetória prevista e que medidas a sustentam?"], "https://orcamentobrasileiro.com.br/divida"),
  }] : []),
  {
    id: "tcu", titulo: `Contas de ${ANO} no TCU`, numero: "Ressalvas",
    regra: "O parecer do Tribunal de Contas recomendou aprovar, mas com ressalvas.", fonte: { nome: "Tribunal de Contas da União", url: ref.tcu.url },
    pergunta: pedido(
      `O TCU emitiu parecer pela aprovação com ressalvas das contas do Presidente da República de ${ANO}.`,
      ["Que providências foram tomadas para cada ressalva e recomendação?", "Quais os prazos e os órgãos responsáveis?"], ref.tcu.url),
  },
];

export const emOrdem = [
  meta.cumprida && { titulo: "Meta fiscal", detalhe: `${moeda(meta.valor)}, piso de ${moeda(meta.piso)}` },
  limite.uso <= 1 && { titulo: "Limite de gastos", detalhe: `${pct(limite.uso)} do limite usado` },
  ref.minimos.saude.percentual >= 100 && { titulo: "Mínimo da saúde", detalhe: `${num(ref.minimos.saude.percentual, 0)}% do exigido` },
  ref.minimos.educacao.percentual >= 100 && { titulo: "Mínimo da educação", detalhe: `${num(ref.minimos.educacao.percentual, 0)}% do exigido` },
].filter((x): x is { titulo: string; detalhe: string } => Boolean(x));

const nomesSub = (atual as Doc).dims.subfuncao;
/** Dinheiro de um órgão: totais, variação real e maiores destinos. */
export function ficha(orgao: string) {
  const total = porOrgao.get(orgao)!;
  const anteriorPago = antes.get(orgao)?.pago ?? 0;
  const subAntes = somar(anterior as Doc, "subfuncao", orgao);
  return {
    ...total, nome: (atual as Doc).dims.orgao[orgao],
    variacao: anteriorPago > 0 ? total.pago / (anteriorPago * inflacao) - 1 : null,
    destinos: [...somar(atual as Doc, "subfuncao", orgao)]
      .sort((a, b) => b[1].pago - a[1].pago).slice(0, 6)
      .map(([cod, t]) => ({
        nome: nomesSub[cod], ...t,
        variacao: (subAntes.get(cod)?.pago ?? 0) > 0 ? t.pago / (subAntes.get(cod)!.pago * inflacao) - 1 : null,
      })),
  };
}
/** Órgãos com ficha: os da tabela e os que têm metas no PPA e orçamento. */
export const comFicha = [...new Set([...equipes.map((e) => e.cod), ...Object.keys(ppa.orgaos).filter((c) => porOrgao.has(c))])];
export { ppa };
