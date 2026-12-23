import { createSignal, For, Show } from "solid-js";
import { Selo } from "@/components/Alertas";
import { Cobrar } from "@/components/Cobrar";
import { Card } from "@/components/ui/card";
import type { MetaTela } from "@/lib/alertas";

const SITUACAO = {
  nao: ["alto", "Não cumpriu"], quase: ["atencao", "Quase"], cumprida: ["ok", "Cumpriu"],
  duvidosa: ["neutro", "Não verificável"], "sem-dado": ["neutro", "Sem dado"],
} as const;
const ORDEM = { nao: 0, quase: 1, cumprida: 2, duvidosa: 3, "sem-dado": 4 };
const LIMITE = 10;

export function Metas(props: { metas: MetaTela[] }) {
  const [todas, setTodas] = createSignal(false);
  const ordenadas = () => [...props.metas].sort((a, b) => ORDEM[a.situacao] - ORDEM[b.situacao]);
  return (
    <Card class="gap-0 py-0">
      <ul class="divide-y">
        <For each={todas() ? ordenadas() : ordenadas().slice(0, LIMITE)}>{(m) => (
          <li class="grid gap-x-3 gap-y-2 p-4 grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_8rem_14rem_6rem]">
            <div class="col-span-2 md:col-span-1">
              <h3 class="text-sm font-medium">{m.nome}</h3>
              <p class="mt-1 line-clamp-2 text-xs text-muted-foreground md:line-clamp-none">Medido por: {m.indicador}</p>
              <Show when={m.zero}><p class="mt-1 text-xs">O relatório informa zero. Pode ser falta de apuração.</p></Show>
              <Show when={m.motivo}><p class="mt-1 text-xs"><span class="font-medium">Motivo declarado:</span> {m.motivo}</p></Show>
            </div>
            <div class="col-span-2 md:col-span-1"><Selo tom={SITUACAO[m.situacao][0]}>{SITUACAO[m.situacao][1]}</Selo></div>
            <dl class="flex gap-5 text-sm tabular-nums md:grid md:grid-cols-2 md:gap-2 md:text-right">
              <div><dt class="text-xs text-muted-foreground">Previsto</dt><dd>{m.alvo}</dd></div>
              <div><dt class="text-xs text-muted-foreground">Alcançado</dt><dd class="text-base font-semibold">{m.feito}</dd></div>
            </dl>
            <div class="text-right">
              <Show when={m.situacao === "nao" || m.situacao === "quase"}><Cobrar assunto={m.nome} pergunta={m.pergunta} /></Show>
            </div>
          </li>
        )}</For>
      </ul>
      <Show when={props.metas.length > LIMITE}>
        <button type="button" class="m-3 min-h-11 rounded-md border text-sm font-medium hover:bg-accent" aria-expanded={todas()} onClick={() => setTodas(!todas())}>
          {todas() ? `Mostrar só ${LIMITE}` : `Ver todas as ${props.metas.length} metas`}
        </button>
      </Show>
    </Card>
  );
}
