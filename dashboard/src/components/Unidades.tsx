import { createSignal, For, onMount } from "solid-js";
import type { Unidade } from "@/lib/formato";

const OPCOES: [Unidade, string][] = [["cem", "De cada R$\u00a0100"], ["total", "Total"], ["pessoa", "Por pessoa"]];

/** A medida escolhida vale para todas as telas e fica guardada neste aparelho. */
export function usarUnidade() {
  const [unidade, setUnidade] = createSignal<Unidade>("cem");
  onMount(() => {
    const guardada = localStorage.getItem("unidade");
    if (OPCOES.some(([id]) => id === guardada)) setUnidade(guardada as Unidade);
  });
  return [unidade, (u: Unidade) => { setUnidade(u); localStorage.setItem("unidade", u); }] as const;
}

/** Troca a medida de todos os valores da tela. */
export const Unidades = (props: { valor: Unidade; mudar: (u: Unidade) => void }) => (
  <div class="inline-flex rounded-lg bg-secondary p-1" role="group" aria-label="Mostrar os valores">
    <For each={OPCOES}>{([id, nome]) => (
      <button type="button" aria-pressed={props.valor === id} onClick={() => props.mudar(id)}
        class="min-h-10 rounded-md px-3 text-sm font-medium text-muted-foreground outline-ring focus-visible:outline-2 aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm">{nome}</button>
    )}</For>
  </div>
);
