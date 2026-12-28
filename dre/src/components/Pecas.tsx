import { For, type JSX } from "solid-js";
import { periodos } from "@/lib/dre";

export const Cartao = (p: { titulo: string; apoio?: JSX.Element; acao?: JSX.Element; class?: string; children: JSX.Element }) => (
  <section class={`rounded-xl bg-cartao p-4 shadow-cartao sm:p-6 ${p.class ?? ""}`}>
    <div class="flex items-start justify-between gap-4">
      <div><h2 class="text-lg font-medium tracking-tight">{p.titulo}</h2>{p.apoio && <p class="mt-0.5 text-sm text-suave">{p.apoio}</p>}</div>
      {p.acao}
    </div>
    {p.children}
  </section>
);

export const Escolha = (p: { valor: string; onTroca: (v: string) => void }) => (
  <label class="relative inline-flex shrink-0 items-center rounded-lg bg-cartao text-sm font-medium shadow-cartao">
    <span class="sr-only">Período</span>
    <select class="h-11 appearance-none rounded-lg bg-transparent pr-9 pl-3.5" onChange={(e) => p.onTroca(e.currentTarget.value)}>
      <For each={[...periodos].reverse()}>{(x) => <option value={x.id} selected={x.id === p.valor}>{x.rotulo}</option>}</For>
    </select>
    <svg class="pointer-events-none absolute right-3 size-4 text-suave" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
  </label>
);

/** A barra de uma linha da cascata, com o zero marcado. */
export const Barra = (p: { de: number; ate: number; min: number; max: number; cor: string; class?: string }) => {
  const x = (v: number) => ((v - p.min) / (p.max - p.min)) * 100;
  return (
    <span class={`relative block ${p.class ?? ""}`} aria-hidden="true">
      <span class="absolute -inset-y-1 w-px bg-linha-forte" style={{ left: `${x(0)}%` }} />
      <span class="absolute inset-y-0 min-w-0.5 rounded-[3px] transition-[left,width] duration-300 motion-reduce:transition-none" style={{ left: `${x(Math.min(p.de, p.ate))}%`, width: `${Math.abs(x(p.ate) - x(p.de))}%`, background: p.cor }} />
    </span>
  );
};
export const corDe = (l: { id: string; cor?: string; total?: boolean }, v: number) => (v < 0 && l.total ? "var(--falta)" : l.total ? "var(--entra)" : (l.cor ?? "var(--linha-forte)"));

/** Um valor por ano. O último e o maior ganham número. */
export const Colunas = (p: { anos: number[]; valores: number[]; atual?: string; cor: (v: number) => string; rotulo: (v: number) => string; alto?: number; todos?: boolean }) => {
  const max = () => Math.max(0, ...p.valores), min = () => Math.min(0, ...p.valores), y = (v: number) => ((max() - v) / (max() - min() || 1)) * 100;
  return (
    <div>
      <div class="relative flex gap-1 sm:gap-1.5" style={{ height: `${p.alto ?? 150}px` }}>
        <For each={p.valores}>{(v, i) => (
          <div class="group relative flex-1" title={`${p.anos[i()]}: ${p.rotulo(v)}`}>
            <div class="absolute inset-x-0 min-h-0.5 rounded-[3px]" style={{ top: `${y(Math.max(v, 0))}%`, height: `${Math.abs(y(v) - y(0))}%`, background: p.cor(v), opacity: !p.atual || String(p.anos[i()]) === p.atual ? 1 : 0.38 }} />
          </div>
        )}</For>
        <div class="absolute inset-x-0 h-px bg-linha-forte" style={{ top: `${y(0)}%` }} />
      </div>
      <div class="mt-2 flex gap-1 text-center text-xs text-suave tabular-nums sm:gap-1.5" aria-hidden="true">
        <For each={p.anos}>{(a) => <span class={`flex-1 ${String(a) === p.atual ? "font-semibold text-tinta" : ""}`}>{String(a).slice(2)}</span>}</For>
      </div>
      <table class="sr-only"><tbody><For each={p.anos}>{(a, i) => <tr><th>{a}</th><td>{p.rotulo(p.valores[i()])}</td></tr>}</For></tbody></table>
    </div>
  );
};
