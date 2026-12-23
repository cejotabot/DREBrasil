/** Lê os JSON publicados e devolve linhas simples (um código por dimensão), para gastos e receitas. */
export const ANO = 2025;

export interface Linha { c: Record<string, string>; v: number; base: number; emp: number }
export interface Base { atual: Linha[]; antes: Linha[]; dims: Record<string, Record<string, string>>; inflacao: number }
export interface Filtro { dim: string; cod: string }
export interface Item { cod: string; nome: string; v: number; base: number; emp: number; antes: number; variacao: number | null }

const REFINANCIAMENTO = new Set(["841", "842"]);

async function baixar<T>(caminho: string): Promise<T> {
  const r = await fetch(`/data/${caminho}`);
  if (!r.ok) throw new Error(`Não consegui carregar ${caminho} (HTTP ${r.status})`);
  return r.json();
}

interface Resumo { ipca: { fatores: Record<string, number> } }
/** Quanto R$ 1 do ano anterior vale no ano atual, pelo IPCA de anos.json. */
async function inflacao(): Promise<number> {
  const f = (await baixar<Resumo>("explorer/anos.json")).ipca.fatores;
  return f[String(ANO - 1)] / f[String(ANO)];
}

interface DocGasto { colunas: string[]; dims: Base["dims"]; linhas: (string | number)[][] }
/** Despesa: v = pago, base = autorizado, emp = empenhado. Sem o refinanciamento da dívida. */
export async function carregarGastos(): Promise<Base> {
  const [a, b, fator] = await Promise.all([
    baixar<DocGasto>(`explorer/${ANO}.json`), baixar<DocGasto>(`explorer/${ANO - 1}.json`), inflacao(),
  ]);
  const ler = (doc: DocGasto): Linha[] => {
    const i = (n: string) => doc.colunas.indexOf(n);
    const dims = doc.colunas.slice(0, i("inicial"));
    return doc.linhas
      .filter((l) => !REFINANCIAMENTO.has(l[i("subfuncao")] as string))
      .map((l) => ({
        c: Object.fromEntries(dims.map((d) => [d, l[i(d)] as string])),
        v: l[i("realizado")] as number, base: l[i("atualizado")] as number, emp: l[i("empenhado")] as number,
      }));
  };
  const dims = Object.fromEntries(Object.keys(a.dims).map((d) => [d, { ...b.dims[d], ...a.dims[d] }]));
  dims.funcao["28"] = "Dívida e transferências";
  return { atual: ler(a), antes: ler(b), dims, inflacao: fator };
}

interface DocReceita { colunas: string[]; dims: Base["dims"]; anos: { ano: number; linhas: (string | number)[][] }[] }
/** Receita: v = arrecadado, base = previsto. Sem o refinanciamento da dívida. */
export async function carregarReceitas(): Promise<Base> {
  const [doc, fator] = await Promise.all([baixar<DocReceita>("receitas/uniao.json"), inflacao()]);
  const i = (n: string) => doc.colunas.indexOf(n);
  const ler = (ano: number): Linha[] =>
    doc.anos.find((a) => a.ano === ano)!.linhas
      .filter((l) => !l[i("refin")])
      .map((l) => ({
        c: Object.fromEntries(doc.colunas.slice(0, i("refin")).map((d) => [d, l[i(d)] as string])),
        v: l[i("realizado")] as number, base: l[i("previsto")] as number, emp: 0,
      }));
  return { atual: ler(ANO), antes: ler(ANO - 1), dims: doc.dims, inflacao: fator };
}

export const filtrar = (linhas: Linha[], filtros: Filtro[]) =>
  linhas.filter((l) => filtros.every((f) => l.c[f.dim] === f.cod));

export const totais = (linhas: Linha[]) =>
  linhas.reduce((t, l) => ({ v: t.v + l.v, base: t.base + l.base, emp: t.emp + l.emp }), { v: 0, base: 0, emp: 0 });

/** Variação real; null quando não há base de comparação que faça sentido. */
export const variacao = (agora: number, antes: number, fator: number) =>
  antes > 0 && agora >= 0 && agora / (antes * fator) < 11 ? agora / (antes * fator) - 1 : null;

/** Agrupa por uma dimensão, com o mesmo recorte no ano anterior (já corrigido pela inflação). */
export function agrupar(base: Base, filtros: Filtro[], dim: string): Item[] {
  const grupos = new Map<string, Item>();
  const item = (cod: string) => {
    let g = grupos.get(cod);
    if (!g) grupos.set(cod, (g = { cod, nome: base.dims[dim]?.[cod] ?? cod, v: 0, base: 0, emp: 0, antes: 0, variacao: null }));
    return g;
  };
  for (const l of filtrar(base.atual, filtros)) {
    const g = item(l.c[dim]); g.v += l.v; g.base += l.base; g.emp += l.emp;
  }
  for (const l of filtrar(base.antes, filtros)) item(l.c[dim]).antes += l.v * base.inflacao;
  return [...grupos.values()]
    .map((g) => ({ ...g, variacao: variacao(g.v, g.antes, 1) }))
    .filter((g) => Math.abs(g.v) >= 1e7 || Math.abs(g.antes) >= 1e7)
    .sort((a, b) => b.v - a.v);
}
