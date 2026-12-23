import { createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { moeda, num, pct } from "@/lib/formato";
import type { Fatia } from "@/lib/graficos";

const CORES = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)", "var(--c5)", "var(--c-resto)"];

/** Linha pequena dentro de um indicador; o número escrito é a informação principal.
 *  Sem área preenchida: a base não é zero, e a área faria a variação parecer maior. */
export function Faisca(props: { valores: number[]; anos: number[] }) {
  const escala = () => {
    const min = Math.min(...props.valores), faixa = Math.max(...props.valores) - min || 1;
    return props.valores.map((v) => 28 - ((v - min) / faixa) * 24);
  };
  return (
    <div aria-hidden="true">
      <div class="relative h-9">
        <svg viewBox="0 0 100 32" preserveAspectRatio="none" class="size-full overflow-visible">
          <polyline points={escala().map((y, i) => `${(i / (props.valores.length - 1)) * 100},${y}`).join(" ")} fill="none" stroke="var(--c1)" stroke-width="2" vector-effect="non-scaling-stroke" />
        </svg>
        <span class="absolute right-0 size-2 translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--c1)] ring-2 ring-card" style={{ top: `${(escala().at(-1)! / 32) * 100}%` }} />
      </div>
      <div class="flex justify-between text-xs text-muted-foreground"><span>{props.anos[0]}</span><span>{props.anos.at(-1)}</span></div>
    </div>
  );
}

/** Linhas por ano, com leitura ao passar o dedo ou o mouse. A tabela abaixo repete os números. */
export function Linhas(props: { anos: number[]; series: { nome: string; valores: number[]; cor?: string }[] }) {
  const cor = (k: number) => props.series[k].cor ?? CORES[k];
  const [largura, setLargura] = createSignal(640);
  const [ativo, setAtivo] = createSignal<number | null>(null);
  let caixa!: HTMLDivElement;
  onMount(() => {
    // no quadro seguinte, para o redimensionamento não disparar outro no mesmo ciclo
    const o = new ResizeObserver(([e]) => requestAnimationFrame(() => setLargura(e.contentRect.width)));
    o.observe(caixa);
    onCleanup(() => o.disconnect());
  });
  const A = 260, E = 52, D = 8, T = 10, B = 24;
  const teto = () => Math.ceil(Math.max(...props.series.flatMap((s) => s.valores)) / 1e12) * 1e12;
  const x = (i: number) => E + (i / (props.anos.length - 1)) * (largura() - E - D);
  const y = (v: number) => T + (1 - v / teto()) * (A - T - B);
  const marcas = () => Array.from({ length: teto() / 1e12 + 1 }, (_, i) => i * 1e12);
  const mover = (e: PointerEvent) => {
    const px = e.clientX - caixa.getBoundingClientRect().left;
    setAtivo(Math.max(0, Math.min(props.anos.length - 1, Math.round(((px - E) / (largura() - E - D)) * (props.anos.length - 1)))));
  };
  const i = () => ativo() ?? props.anos.length - 1;
  return (
    <div>
      <div class="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <span class="font-semibold tabular-nums">{props.anos[i()]}</span>
        <For each={props.series}>{(s, k) => (
          <span class="flex items-center gap-1.5">
            <span class="h-0.5 w-4 rounded" style={{ background: cor(k()) }} aria-hidden="true" />
            <span class="text-muted-foreground">{s.nome}</span><span class="font-semibold tabular-nums">{moeda(s.valores[i()])}</span>
          </span>
        )}</For>
      </div>
      <div ref={caixa} class="touch-pan-y rounded-md" tabindex="0" aria-label="Use as setas para ler cada ano"
        onKeyDown={(e) => {
          const passo = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
          if (passo) { e.preventDefault(); setAtivo(Math.max(0, Math.min(props.anos.length - 1, i() + passo))); }
        }} onPointerMove={mover} onPointerDown={mover} onPointerLeave={() => setAtivo(null)}>
        <svg width={largura()} height={A} role="img" aria-label={`${props.series.map((s) => s.nome).join(" e ")}, de ${props.anos[0]} a ${props.anos.at(-1)}`}>
          <For each={marcas()}>{(m) => (
            <g>
              <line x1={E} x2={largura() - D} y1={y(m)} y2={y(m)} stroke="var(--border)" />
              <text x={E - 6} y={y(m) + 4} text-anchor="end" class="fill-muted-foreground text-xs">{m / 1e12} tri</text>
            </g>
          )}</For>
          <For each={props.anos}>{(a, k) => (
            <Show when={largura() > 520 || k() % 2 === 1}>
              <text x={x(k())} y={A - 6} text-anchor={k() === props.anos.length - 1 ? "end" : "middle"} class="fill-muted-foreground text-xs">{a}</text>
            </Show>
          )}</For>
          <line x1={x(i())} x2={x(i())} y1={T} y2={A - B} stroke="var(--muted-foreground)" />
          <For each={props.series}>{(s, k) => (
            <g>
              <polyline points={s.valores.map((v, j) => `${x(j)},${y(v)}`).join(" ")} fill="none" stroke={cor(k())} stroke-width="2" stroke-linejoin="round" />
              <circle cx={x(i())} cy={y(s.valores[i()])} r="4.5" fill={cor(k())} stroke="var(--card)" stroke-width="2" />
            </g>
          )}</For>
        </svg>
      </div>
      <details class="mt-2 text-sm">
        <summary class="min-h-11 cursor-pointer content-center text-muted-foreground">Ver os números em tabela</summary>
        <table class="w-full text-right tabular-nums">
          <thead><tr><th class="text-left font-medium">Ano</th><For each={props.series}>{(s) => <th class="font-medium">{s.nome}</th>}</For></tr></thead>
          <tbody><For each={props.anos}>{(a, j) => <tr class="border-t"><td class="py-1 text-left">{a}</td><For each={props.series}>{(s) => <td>{moeda(s.valores[j()])}</td>}</For></tr>}</For></tbody>
        </table>
      </details>
    </div>
  );
}

/** Rosca com até 6 fatias; a legenda ao lado traz nome e percentual de cada uma. */
export function Rosca(props: { fatias: Fatia[]; centro: string; sub: string }) {
  const total = () => props.fatias.reduce((t, f) => t + f.valor, 0);
  const R = 42, C = 2 * Math.PI * R;
  const arcos = () => {
    let antes = 0;
    return props.fatias.map((f) => {
      const parte = f.valor / total(), arco = { tam: Math.max(0, parte * C - 0.8), inicio: antes * C };
      antes += parte;
      return arco;
    });
  };
  return (
    <div class="flex flex-col items-center gap-4">
      <div class="relative size-44">
        <svg viewBox="0 0 100 100" class="size-full -rotate-90" aria-hidden="true">
          <For each={arcos()}>{(a, i) => (
            <circle cx="50" cy="50" r={R} fill="none" stroke={CORES[i()]} stroke-width="13" stroke-dasharray={`${a.tam} ${C - a.tam}`} stroke-dashoffset={-a.inicio}><title>{`${props.fatias[i()].nome}: ${moeda(props.fatias[i()].valor)}`}</title></circle>
          )}</For>
        </svg>
        <div class="absolute inset-0 grid place-content-center text-center">
          <span class="text-lg font-semibold tabular-nums">{props.centro}</span>
          <span class="text-xs text-muted-foreground">{props.sub}</span>
        </div>
      </div>
      <ul class="w-full space-y-1.5 text-sm">
        <For each={props.fatias}>{(f, i) => (
          <li class="flex items-center gap-2">
            <span class="size-2.5 shrink-0 rounded-sm" style={{ background: CORES[i()] }} aria-hidden="true" />
            <span class="min-w-0 flex-1 truncate">{f.nome}</span>
            <span class="font-semibold tabular-nums">{pct(f.valor / total(), 0)}</span>
          </li>
        )}</For>
      </ul>
    </div>
  );
}

/** Meia-lua: quanto de um exigido ou permitido foi usado. A marca é o ponto de referência (100%). */
export function Arco(props: { valor: number; max: number; titulo: string; detalhe: string; ok: boolean }) {
  const L = Math.PI * 40;
  const marca = () => {
    const a = Math.PI * (1 - 100 / props.max);
    return { x1: 50 + 33 * Math.cos(a), y1: 48 - 33 * Math.sin(a), x2: 50 + 47 * Math.cos(a), y2: 48 - 47 * Math.sin(a) };
  };
  return (
    <div class="text-center">
      <svg viewBox="0 0 100 54" class="mx-auto w-full max-w-36" aria-hidden="true">
        <path d="M10 48 A40 40 0 0 1 90 48" fill="none" stroke="var(--muted)" stroke-width="9" />
        <path d="M10 48 A40 40 0 0 1 90 48" fill="none" stroke="var(--c1)" stroke-width="9" stroke-dasharray={`${Math.min(1, props.valor / props.max) * L} ${L}`} />
        <line {...marca()} stroke="var(--foreground)" stroke-width="1.5" />
        <text x="50" y="47" text-anchor="middle" class="fill-foreground text-[15px] font-semibold">{num(props.valor, 0)}%</text>
      </svg>
      <p class="mt-1 text-sm font-medium">{props.titulo}</p>
      <p class="text-xs text-muted-foreground"><span class={props.ok ? "text-ok" : "text-atencao"}>{props.ok ? "✓ " : "! "}</span>{props.detalhe}</p>
    </div>
  );
}
