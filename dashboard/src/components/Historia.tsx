import { createSignal, onCleanup, onMount } from "solid-js";
import { quantia, type Unidade } from "@/lib/formato";

/** A história de um valor desde 2014, começando do zero. Passar o dedo lê cada ano. */
export function Historia(props: { anos: number[]; valores: number[]; totais: number[]; unidade: Unidade; alta?: boolean; cor?: string }) {
  const [largura, setLargura] = createSignal(320);
  const [ativo, setAtivo] = createSignal<number | null>(null);
  let caixa!: HTMLDivElement;
  onMount(() => {
    const o = new ResizeObserver(([e]) => requestAnimationFrame(() => e.contentRect.width && setLargura(e.contentRect.width)));
    o.observe(caixa);
    onCleanup(() => o.disconnect());
  });
  const A = () => (props.alta ? 200 : 104), M = 7;
  const fim = () => props.anos.length - 1;
  const i = () => ativo() ?? fim();
  const x = (k: number) => M + (k / fim()) * (largura() - 2 * M);
  /** Em cada R$ 100, compara com o total do próprio ano; nas outras medidas, o valor sem a inflação. */
  const desenho = () => (props.unidade === "cem" ? props.valores.map((v, k) => v / props.totais[k]) : props.valores);
  const teto = () => Math.max(...desenho()) || 1;
  const y = (v: number) => M + (1 - Math.max(0, v) / teto()) * (A() - M - 1);
  const pontos = () => desenho().map((v, k) => `${x(k)},${y(v)}`).join(" ");
  const cor = () => props.cor ?? "var(--serie)";
  const mover = (e: PointerEvent) => {
    const px = e.clientX - caixa.getBoundingClientRect().left;
    setAtivo(Math.max(0, Math.min(fim(), Math.round(((px - M) / (largura() - 2 * M)) * fim()))));
  };
  return (
    <div>
      <p class="mb-1 text-sm" aria-live="polite">
        <span class="text-muted-foreground">Em {props.anos[i()]}: </span><span class="font-semibold tabular-nums">{quantia(props.valores[i()], props.unidade, props.totais[i()])}</span>
      </p>
      <div ref={caixa} class="touch-pan-y rounded-sm outline-offset-4 outline-ring focus-visible:outline-2" tabindex="0" role="group" aria-label="Valor por ano. Use as setas para ler cada ano"
        onPointerMove={mover} onPointerDown={mover} onPointerLeave={() => setAtivo(null)}
        onKeyDown={(e) => {
          const passo = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
          if (passo) { e.preventDefault(); setAtivo(Math.max(0, Math.min(fim(), i() + passo))); }
        }}>
        <svg width="100%" height={A()} viewBox={`0 0 ${largura()} ${A()}`} preserveAspectRatio="none" class="block" aria-hidden="true">
          <polygon points={`${x(0)},${A()} ${pontos()} ${x(fim())},${A()}`} fill={cor()} opacity="0.1" />
          <line x1="0" x2={largura()} y1={A() - 0.5} y2={A() - 0.5} stroke="var(--border)" />
          <polyline points={pontos()} fill="none" stroke={cor()} stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
          <line x1={x(i())} x2={x(i())} y1={y(desenho()[i()])} y2={A()} stroke={cor()} stroke-width="1" opacity={ativo() === null ? 0 : 0.6} />
          <circle cx={x(i())} cy={y(desenho()[i()])} r="4.500" fill={cor()} stroke="var(--card)" stroke-width="2" />
        </svg>
      </div>
      <div class="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums" aria-hidden="true"><span>{props.anos[0]}</span><span>{props.anos[fim()]}</span></div>
    </div>
  );
}
