import { createSignal, For, Show } from "solid-js";

export interface LinhaPlacar { cod: string; nome: string; cumpridas: number; quase: number; nao: number; fora: number }
const PARTES = [["cumpridas", "Cumpriu", "bg-bom", "✓"], ["quase", "Quase", "bg-alerta", "≈"], ["nao", "Não cumpriu", "bg-critico", "✕"], ["fora", "Sem como julgar", "bg-resto", "–"]] as const;

/** Uma barra por ministério, cada uma somando 100% das suas metas. */
export function Placar(props: { linhas: LinhaPlacar[] }) {
  const [todos, setTodos] = createSignal(false);
  const total = (l: LinhaPlacar) => l.cumpridas + l.quase + l.nao + l.fora;
  return (
    <div>
      <ul class="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        <For each={PARTES}>{([, nome, cor, sinal]) => <li class="flex items-center gap-1.5"><span class={`size-2.5 rounded-sm ${cor}`} aria-hidden="true" /><span aria-hidden="true">{sinal}</span>{nome}</li>}</For>
      </ul>
      <ul class="space-y-1">
        <For each={todos() ? props.linhas : props.linhas.slice(0, 10)}>{(l) => (
          <li>
            <a href={`/equipe/${l.cod}`} class="grid min-h-11 grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 rounded-md px-1 hover:bg-accent sm:grid-cols-[13rem_1fr_4.5rem]"
              aria-label={`${l.nome}: ${l.cumpridas} cumpridas, ${l.quase} quase, ${l.nao} não cumpridas, ${l.fora} sem como julgar`}>
              <span class="truncate text-sm">{l.nome.replace(/^Ministério (da |do |de |das |dos )?/, "")}</span>
              <span class="order-3 col-span-2 flex h-4 gap-0.5 overflow-hidden rounded sm:order-none sm:col-span-1">
                <For each={PARTES}>{([k, nome, cor]) => <Show when={l[k]}><span class={cor} title={`${nome}: ${l[k]}`} style={{ width: `${(l[k] / total(l)) * 100}%` }} /></Show>}</For>
              </span>
              <span class="text-right text-sm font-semibold tabular-nums">{l.cumpridas}<span class="font-normal text-muted-foreground">/{total(l)}</span></span>
            </a>
          </li>
        )}</For>
      </ul>
      <details class="mt-2 text-sm">
        <summary class="min-h-11 cursor-pointer content-center text-muted-foreground">Ver os números em tabela</summary>
        <table class="w-full text-right tabular-nums">
          <thead><tr><th class="text-left font-medium">Ministério</th><For each={PARTES}>{([, nome, , sinal]) => <th class="w-10 font-medium" title={nome}><span aria-hidden="true">{sinal}</span><span class="sr-only">{nome}</span></th>}</For></tr></thead>
          <tbody><For each={props.linhas}>{(l) => <tr class="border-t"><td class="py-1 text-left">{l.nome.replace(/^Ministério (da |do |de |das |dos )?/, "")}</td><For each={PARTES}>{([k]) => <td>{l[k]}</td>}</For></tr>}</For></tbody>
        </table>
      </details>
      <Show when={props.linhas.length > 10}>
        <button type="button" class="mt-3 min-h-11 w-full rounded-md border text-sm font-medium hover:bg-accent" aria-expanded={todos()} onClick={() => setTodos(!todos())}>
          {todos() ? "Mostrar só 10" : `Ver todos os ${props.linhas.length}`}
        </button>
      </Show>
    </div>
  );
}
