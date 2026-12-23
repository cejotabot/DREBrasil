import { For } from "solid-js";
import { Cobrar } from "@/components/Cobrar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Alerta } from "@/lib/alertas";

export const Selo = (props: { tom: "ok" | "atencao" | "alto" | "neutro"; children: string }) => (
  <Badge variant="outline" class={{ ok: "border-ok/40 bg-ok/10 text-ok", atencao: "border-atencao/40 bg-atencao/10 text-atencao", alto: "border-destructive/40 bg-destructive/10 text-destructive", neutro: "text-muted-foreground" }[props.tom]}>
    <span aria-hidden="true">{{ ok: "✓", atencao: "!", alto: "✕", neutro: "?" }[props.tom]}</span>{props.children}
  </Badge>
);

export function Alertas(props: { alertas: Alerta[] }) {
  return (
    <Card class="gap-0 py-0">
      <ul class="divide-y">
        <For each={props.alertas}>{(a) => (
          <li class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <Selo tom="atencao">Atenção</Selo>
                <h3 class="font-semibold">{a.titulo}</h3>
              </div>
              <p class="mt-1 text-xs text-muted-foreground">
                {a.regra} <a class="underline" href={a.fonte.url} target="_blank" rel="noopener">{a.fonte.nome}</a>
              </p>
            </div>
            <div class="text-2xl font-semibold tracking-tight tabular-nums sm:w-40 sm:text-right">{a.numero}</div>
            <div class="flex gap-2 sm:w-44 sm:justify-end">
              {a.ver && <a class="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium hover:bg-accent" href={a.ver} aria-label={`Ver: ${a.titulo}`}>Ver</a>}
              <Cobrar assunto={a.titulo} pergunta={a.pergunta} />
            </div>
          </li>
        )}</For>
      </ul>
    </Card>
  );
}
