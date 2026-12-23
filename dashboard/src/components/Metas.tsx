import { For } from "solid-js";
import { Selo } from "@/components/Alertas";
import { Cobrar } from "@/components/Cobrar";
import { Card } from "@/components/ui/card";

interface Meta { nome: string; nota: string; situacao: "cumprida" | "quase" | "nao"; antes: string; meta: string; feito: string; pergunta: string }
const SITUACAO = { nao: ["alto", "Não cumpriu"], quase: ["atencao", "Quase"], cumprida: ["ok", "Cumpriu"] } as const;
const ORDEM = { nao: 0, quase: 1, cumprida: 2 };

export function Metas(props: { metas: Meta[] }) {
  return (
    <Card class="gap-0 py-0">
      <ul class="divide-y">
        <For each={[...props.metas].sort((a, b) => ORDEM[a.situacao] - ORDEM[b.situacao])}>{(m) => (
          <li class="grid gap-3 p-4 md:grid-cols-[1fr_7rem_18rem_6rem] md:items-center">
            <div>
              <h3 class="font-medium">{m.nome}</h3>
              {m.nota && <p class="text-xs text-muted-foreground">{m.nota}</p>}
            </div>
            <div><Selo tom={SITUACAO[m.situacao][0]}>{SITUACAO[m.situacao][1]}</Selo></div>
            <dl class="grid grid-cols-3 gap-2 text-right text-sm tabular-nums">
              <div><dt class="text-xs text-muted-foreground">Em 2024</dt><dd>{m.antes}</dd></div>
              <div><dt class="text-xs text-muted-foreground">Prometido</dt><dd>{m.meta}</dd></div>
              <div><dt class="text-xs text-muted-foreground">Entregue</dt><dd class="text-base font-semibold">{m.feito}</dd></div>
            </dl>
            <div class="md:text-right">{m.situacao !== "cumprida" && <Cobrar assunto={m.nome} pergunta={m.pergunta} />}</div>
          </li>
        )}</For>
      </ul>
    </Card>
  );
}
