import dados from "@/dados/contas.json";

export interface Letra { w: number; h: number; d: string }
export interface Item { palavra: string; v: number }
export interface Gasto extends Item { id: string; itens: Item[] }

export const GASTOS = dados.gastos as Gasto[];
export const RECEITA = dados.receita as { v: number; itens: Item[] };
export const AJUSTES = dados.ajustes, FALTA = dados.falta;
export const LETRAS = dados.letras as Record<string, Letra>;
/** Endereço publicado: as prévias de link precisam dele inteiro. Trocar quando houver domínio. */
export const SITE = "https://lunar-lotus-9ptp.here.now";
export const TOTAL = GASTOS.reduce((a, g) => a + g.v, 0);

const br = (n: number, casas: number) => n.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
/** Recebe R$ milhões. */
export function reais(mi: number) {
  const bi = Math.abs(mi) / 1000;
  return bi >= 999.5 ? `R$\u00a0${br(bi / 1000, 1)}\u00a0tri` : `R$\u00a0${br(bi, bi < 10 ? 1 : 0)}\u00a0bi`;
}

/** nome: para usar em frases. oque: explicação curta. trava: o que impede o corte. */
export const TEXTO: Record<string, { nome: string; oque: string; trava: string; curta: string }> = {
  inss: { nome: "INSS", oque: "Aposentadorias, pensões e auxílios de quem trabalhou na iniciativa privada ou no campo.", trava: "As regras da aposentadoria estão na Constituição. Cortar exige uma reforma aprovada no Congresso.", curta: "reformar a Previdência na Constituição" },
  juros: { nome: "Juros", oque: "O custo da dívida do governo em 2025. Quem emprestou, como bancos, fundos e quem tem Tesouro Direto, recebe por isso.", trava: "O governo não corta juros por decreto: eles dependem da taxa do Banco Central e do tamanho da dívida. Não pagar é calote.", curta: "fazer os juros caírem, sem dar calote" },
  repasses: { nome: "Estados e cidades", oque: "A parte dos impostos que o governo federal arrecada e é obrigado a dividir com estados e municípios.", trava: "A Constituição manda dividir esse dinheiro. Cortar tira caixa de prefeituras e governos estaduais.", curta: "mudar na Constituição a divisão com estados e cidades" },
  pessoal: { nome: "Servidores", oque: "Salários, aposentadorias e pensões de servidores civis e militares, inclusive de quem trabalha em saúde e educação.", trava: "A Constituição impede reduzir salário de servidor, e a maioria tem estabilidade.", curta: "mudar as proteções dos servidores na Constituição" },
  social: { nome: "Ajuda social", oque: "Dinheiro pago direto a quem mais precisa ou perdeu o emprego.", trava: "São direitos garantidos em lei, e o BPC está na Constituição. Cortar depende do Congresso.", curta: "aprovar no Congresso o corte de benefícios sociais" },
  outras: { nome: "Outros", oque: "Tudo que não coube nas outras palavras, de estradas à Defesa. Salários ficam em Servidores.", trava: "Uma parte o governo pode cortar sozinho. Outra não, como as dívidas que ele perdeu na Justiça.", curta: "cortar também gastos obrigatórios, como dívidas perdidas na Justiça" },
  saude: { nome: "Saúde", oque: "SUS: atendimento, remédios e repasses para hospitais. Os salários dos servidores ficam em Servidores.", trava: "A Constituição fixa um mínimo que o governo tem de gastar com saúde.", curta: "mexer no mínimo da saúde na Constituição" },
  educacao: { nome: "Educação", oque: "Escolas, universidades e bolsas. Os salários dos servidores, como professores federais, ficam em Servidores.", trava: "A Constituição fixa um mínimo para a educação e obriga a pagar o Fundeb.", curta: "mexer no mínimo da educação na Constituição" },
  receita: { nome: "Arrecadação", oque: "", trava: "Criar ou aumentar imposto quase sempre depende do Congresso, e alguém paga essa conta.", curta: "aumentar impostos ou fazer a economia crescer" },
};
