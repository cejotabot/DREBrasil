import { createSignal, For } from "solid-js";
import { Selo } from "@/components/Alertas";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Equipe } from "@/lib/alertas";
import { moeda, pct, sinal } from "@/lib/formato";

export function Equipes(props: { equipes: Equipe[] }) {
  const [filtro, setFiltro] = createSignal<"maiores" | "atencao" | "todos">("maiores");
  const lista = () => filtro() === "atencao" ? props.equipes.filter((e) => e.atencao) : filtro() === "todos" ? props.equipes : props.equipes.slice(0, 8);
  const FILTROS = [["maiores", "8 maiores"], ["atencao", "Com alerta"], ["todos", "Todos"]] as const;
  return (
    <Card class="gap-0 py-0">
      <div class="flex gap-2 border-b p-3" role="group" aria-label="Filtrar">
        <For each={FILTROS}>{([id, nome]) => (
          <button type="button" aria-pressed={filtro() === id} onClick={() => setFiltro(id)}
            class="min-h-11 rounded-md border px-3 text-sm font-medium aria-pressed:bg-primary aria-pressed:text-primary-foreground">{nome}</button>
        )}</For>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead class="pl-4">Equipe</TableHead>
            <TableHead class="text-right">Pagou do autorizado</TableHead>
            <TableHead class="hidden text-right sm:table-cell">Metas 2024</TableHead>
            <TableHead class="hidden text-right md:table-cell">Verba autorizada</TableHead>
            <TableHead class="hidden text-right md:table-cell">Pago sobre 2024</TableHead>
            <TableHead class="hidden pr-4 text-right sm:table-cell">Situação</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <For each={lista()}>{(e) => (
            <TableRow>
              <TableCell class="w-full min-w-36 py-3 pl-4 font-medium whitespace-normal">
                <a class="block min-h-11 content-center underline underline-offset-4" href={`/equipe/${e.cod}`}>{e.nome} ›</a>
                <div class="mt-1 text-xs font-normal text-muted-foreground sm:hidden">{e.metas.avaliadas ? `Metas 2024: ${e.metas.cumpridas} de ${e.metas.avaliadas}` : ""}</div>
              </TableCell>
              <TableCell class="text-right tabular-nums">
                <div class="font-semibold">{pct(e.uso, 0)}</div>
                <div class="ml-auto mt-1 h-1.5 w-24 rounded-full bg-muted" aria-hidden="true">
                  <div class={`h-full rounded-full ${e.atencao ? "bg-atencao" : "bg-serie"}`} style={{ width: `${Math.min(100, e.uso * 100)}%` }} />
                </div>
                {e.atencao && <div class="mt-1 text-xs text-atencao sm:hidden">! menos da metade</div>}
              </TableCell>
              <TableCell class="hidden text-right whitespace-nowrap tabular-nums sm:table-cell">
                {e.metas.avaliadas ? `${e.metas.cumpridas} de ${e.metas.avaliadas}` : <span class="text-muted-foreground">sem dado</span>}
              </TableCell>
              <TableCell class="hidden text-right tabular-nums md:table-cell">{moeda(e.autorizado)}</TableCell>
              <TableCell class="hidden text-right tabular-nums md:table-cell">{e.variacao === null ? "—" : sinal(e.variacao)}</TableCell>
              <TableCell class="hidden pr-4 text-right sm:table-cell">
                {e.atencao ? <Selo tom="atencao">Pagou pouco</Selo> : <span class="text-muted-foreground">Sem alerta</span>}
              </TableCell>
            </TableRow>
          )}</For>
        </TableBody>
      </Table>
    </Card>
  );
}
