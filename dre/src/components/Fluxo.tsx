import { createMemo, createSignal, For, onCleanup, onMount } from "solid-js";
import { DESTINOS, linha, moeda, type Periodo } from "@/lib/dre";

interface No { nome: string; valor: number; cor: string; href?: string; y: number; h: number; topo: number; m: number }
const LARGO = 10, MINIMO = 36;

/** O caminho do dinheiro: de onde entrou (mais o que faltou) até para onde foi. */
export const Fluxo = (p: { periodo: Periodo; busca: string }) => {
  let caixa!: HTMLDivElement;
  const [w, setW] = createSignal(1000);
  onMount(() => { const o = new ResizeObserver(() => setW(caixa.clientWidth)); o.observe(caixa); onCleanup(() => o.disconnect()); });
  const H = () => (w() < 600 ? 470 : 480);

  const cena = createMemo(() => {
    const l = p.periodo.linhas, aj = l.ajustes.v;
    const itens = l.receita.itens, grandes = itens.filter((i) => i[0] !== "Demais").slice(0, 6), usado = grandes.reduce((s, i) => s + i[1], 0);
    const CURTO: Record<string, string> = { "Contribuição para o INSS": "Contribuição ao INSS", "Contribuição sobre o lucro (CSLL)": "CSLL, sobre lucros", "Petróleo e recursos naturais": "Petróleo e minérios" };
    const esq = [...grandes.map((i) => ({ nome: CURTO[i[0]] ?? i[0], valor: i[1], cor: "var(--entra)" })), { nome: "Outras receitas", valor: l.receita.v - usado, cor: "var(--entra)" }];
    if (aj > 0) esq[esq.length - 1].valor += aj;
    if (l.resultado.v < 0) esq.push({ nome: "Faltou: virou dívida", valor: -l.resultado.v, cor: "var(--falta)" });
    const dir = DESTINOS.map((id) => ({ nome: linha(id).curto, valor: Math.abs(l[id].v), cor: linha(id).cor!, href: `/dre/completa/${p.busca}#${id}` })) as { nome: string; valor: number; cor: string; href?: string }[];
    if (aj < 0) dir.find((d) => d.nome === "Resto")!.valor -= aj;
    if (l.resultado.v > 0) dir.push({ nome: "Sobrou", valor: l.resultado.v, cor: "var(--entra)" });
    const total = dir.reduce((s, d) => s + d.valor, 0);
    // a maior escala em que as duas pilhas cabem, com espaço para cada rótulo
    const alto = (ns: { valor: number }[], e: number) => ns.reduce((s, n) => s + Math.max(n.valor * e + 6, MINIMO), 0);
    let a = 0, b = H() / total;
    for (let k = 0; k < 30; k++) { const e = (a + b) / 2; if (Math.max(alto(esq, e), alto(dir, e)) > H()) b = e; else a = e; }
    const e = a, meio0 = (H() - total * e) / 2;
    const por = (ns: { nome: string; valor: number; cor: string; href?: string }[]): No[] => {
      let y = (H() - alto(ns, e)) / 2, m = meio0;
      return ns.map((n) => { const h = Math.max(n.valor * e, 1.5), cabe = Math.max(n.valor * e + 6, MINIMO), no = { ...n, topo: y, y: y + (cabe - h) / 2, h, m }; y += cabe; m += n.valor * e; return no; });
    };
    return { esq: por(esq), dir: por(dir), meio0, meioH: total * e, total };
  });
  const faixa = (x0: number, y0: number, x1: number, y1: number, h: number) => { const c = (x0 + x1) / 2; return `M${x0} ${y0}C${c} ${y0} ${c} ${y1} ${x1} ${y1}V${y1 + h}C${c} ${y1 + h} ${c} ${y0 + h} ${x0} ${y0 + h}Z`; };
  const meio = () => (w() - LARGO) / 2;
  const largura = () => Math.min(190, w() * 0.42);
  return (
    <div ref={caixa} class="relative mt-5">
      <svg width="100%" height={H()} viewBox={`0 0 ${w()} ${H()}`} role="img" aria-label={`Fluxo do dinheiro: ${cena().esq.map((n) => `${n.nome}, ${moeda(n.valor)}`).join("; ")}. Destinos: ${cena().dir.map((n) => `${n.nome}, ${moeda(n.valor)}`).join("; ")}.`}>
        <For each={cena().esq}>{(n) => <><path d={faixa(LARGO, n.y, meio(), n.m, n.h)} fill={n.cor} opacity="0.13" /><rect x="0" y={n.y} width={LARGO} height={n.h} rx="3" fill={n.cor} /></>}</For>
        <rect x={meio()} y={cena().meio0} width={LARGO} height={cena().meioH} rx="3" fill="var(--tinta)" />
        <For each={cena().dir}>{(n) => <><path d={faixa(meio() + LARGO, n.m, w() - LARGO, n.y, n.h)} fill={n.cor} opacity="0.15" /><rect x={w() - LARGO} y={n.y} width={LARGO} height={n.h} rx="3" fill={n.cor} /></>}</For>
      </svg>
      {/* os rótulos ficam por cima do desenho; os destinos são links para a linha da DRE */}
      <For each={cena().esq}>{(n) => <p class="fluxo-texto" style={{ top: `${n.y + n.h / 2}px`, left: `${LARGO + 8}px` }} aria-hidden="true"><b>{n.nome}</b><span>{moeda(n.valor)}</span></p>}</For>
      <For each={cena().dir}>{(n) => (
        <a href={n.href} class="fluxo-texto fluxo-link" aria-label={`${n.nome}: ${moeda(n.valor)}. Ver na DRE`} style={{ top: `${n.y + n.h / 2}px`, right: "0", width: `${largura()}px`, "min-height": `${Math.max(MINIMO, n.h)}px`, "padding-right": `${LARGO + 8}px` }}><b>{n.nome}</b><span>{moeda(n.valor)}</span></a>
      )}</For>
    </div>
  );
};
