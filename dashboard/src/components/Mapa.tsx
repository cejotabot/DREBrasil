import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";
import { createMemo, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { moeda, pct } from "@/lib/formato";

export interface Bloco { cod: string; nome: string; v: number }

/** Mapa de blocos: a área de cada um é o valor. Os maiores (menos no celular); a tabela abaixo tem todos. */
export function Mapa(props: { itens: Bloco[]; abrir?: (cod: string) => void }) {
  const [largura, setLargura] = createSignal(640);
  let caixa!: HTMLDivElement;
  onMount(() => {
    // no quadro seguinte, para o redimensionamento não disparar outro no mesmo ciclo
    const o = new ResizeObserver(([e]) => requestAnimationFrame(() => e.contentRect.width && setLargura(e.contentRect.width)));
    o.observe(caixa);
    onCleanup(() => o.disconnect());
  });
  const altura = () => (largura() < 520 ? 360 : 320);
  const blocos = createMemo(() => {
    const positivos = props.itens.filter((i) => i.v > 0).sort((a, b) => b.v - a.v);
    const max = largura() < 520 ? 5 : 12;
    const lista = positivos.slice(0, max);
    const resto = positivos.slice(max).reduce((t, i) => t + i.v, 0);
    if (resto > 0) lista.push({ cod: "", nome: `Outros ${positivos.length - max}`, v: resto });
    const total = positivos.reduce((t, i) => t + i.v, 0);
    const raiz = hierarchy<{ children?: Bloco[] } & Partial<Bloco>>({ children: lista }).sum((d) => d.v ?? 0);
    return treemap<{ children?: Bloco[] } & Partial<Bloco>>().tile(treemapSquarify).size([largura(), altura()]).paddingInner(2)(raiz)
      .leaves().map((f) => ({ ...(f.data as Bloco), parte: f.data.v! / total, x: f.x0, y: f.y0, w: f.x1 - f.x0, h: f.y1 - f.y0 }));
  });
  return (
    <div ref={caixa} class="relative w-full" style={{ height: `${altura()}px` }}>
      <For each={blocos()}>{(b) => (
        <button type="button" class="absolute overflow-hidden rounded-md p-2 text-left text-white enabled:hover:brightness-110"
          style={{ left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px`, background: b.cod ? "var(--bloco)" : "var(--bloco-resto)" }}
          disabled={!b.cod || !props.abrir} onClick={() => props.abrir?.(b.cod)}
          title={`${b.nome}: ${moeda(b.v)} (${pct(b.parte)})`} aria-label={`${b.nome}: ${moeda(b.v)}, ${pct(b.parte)}`}>
          <Show when={b.w > 60 && b.h > 56}>
            <span class="line-clamp-2 text-xs leading-tight font-medium">{b.nome}</span>
            <span class="block text-sm font-semibold tabular-nums">{pct(b.parte, 0)}</span>
            <Show when={b.h > 84 && b.w > 110}><span class="block text-xs opacity-90 tabular-nums">{moeda(b.v)}</span></Show>
          </Show>
        </button>
      )}</For>
    </div>
  );
}
