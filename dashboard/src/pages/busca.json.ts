import { lados, type Lado } from "../lib/temas";

/** Índice da busca: cada tema e cada item, com o nome que aparece na tela. */
export function GET() {
  const achados = (Object.keys(lados) as Lado[]).flatMap((lado) => lados[lado].flatMap((t) => [
    { nome: t.nome, tema: t.nome, id: t.id, lado, valor: Math.round(t.valor), geral: true },
    ...t.itens.filter((i) => i.valor > 5e7 && i.nome !== t.nome).map((i) => ({ nome: i.nome, tema: t.nome, id: t.id, lado, valor: Math.round(i.valor), geral: false })),
  ]));
  achados.sort((a, b) => Number(b.geral) - Number(a.geral) || b.valor - a.valor);
  return new Response(JSON.stringify(achados.map(({ geral, ...a }) => a)), { headers: { "Content-Type": "application/json" } });
}
