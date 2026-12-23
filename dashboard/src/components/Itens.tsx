import { For, Show } from "solid-js";
import { pct, quantia, type Unidade } from "@/lib/formato";

/** O que há dentro de um tema: barras a partir do zero, "Outros itens" em cor neutra.
 *  `total` é o do tema; `geral`, o de tudo. Em cada R$ 100, os itens somam o valor do tema. */
export function Itens(props: { itens: { nome: string; valor: number }[]; total: number; geral: number; unidade: Unidade }) {
  const maior = () => Math.max(...props.itens.map((i) => i.valor)) || 1;
  return (
    <ul class="space-y-3">
      <For each={props.itens}>{(i) => (
        <li>
          <div class="flex items-baseline gap-3 text-sm">
            <span class="min-w-0 flex-1">{i.nome}</span>
            <span class="font-semibold whitespace-nowrap tabular-nums">{quantia(i.valor, props.unidade, props.geral)}</span>
            <Show when={props.unidade !== "cem"}><span class="w-9 text-right text-muted-foreground tabular-nums">{i.valor / props.total < 0.005 ? "<1%" : pct(i.valor / props.total, 0)}</span></Show>
          </div>
          <div class="mt-1.5 h-1.5 rounded-full bg-muted" aria-hidden="true">
            <div class={`h-full min-w-1 rounded-full ${i.nome === "Outros itens" ? "bg-nota-clara" : "bg-serie"}`} style={{ width: `${(i.valor / maior()) * 100}%` }} />
          </div>
        </li>
      )}</For>
    </ul>
  );
}
