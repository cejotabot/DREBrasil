import { createSignal, For, Show } from "solid-js";
import { Cedula, type Pedaco } from "@/components/Cedula";
import { Cobrar } from "@/components/Cobrar";
import { Historia } from "@/components/Historia";
import { Icone } from "@/components/Icone";
import { Itens } from "@/components/Itens";
import { Unidades, usarUnidade } from "@/components/Unidades";
import { moeda, pct, quantia, sinal, type Unidade } from "@/lib/formato";
import type { Lado, Tema } from "@/lib/temas";

/** Resumo de um tema: embaixo da linha no celular, ao lado da lista no computador. */
function Resumo(props: { tema: Tema; anos: number[]; totais: number[]; unidade: Unidade; lado: Lado; comTitulo?: boolean }) {
  const t = () => props.tema;
  const geral = () => props.totais[props.totais.length - 1];
  const passado = () => props.totais.length - 2;
  return (
    <div class="surge space-y-5">
      <div>
        <Show when={props.comTitulo}>
          <h2 class="flex items-center gap-2 text-xl leading-tight font-semibold"><Icone nome={t().id} class="size-6 shrink-0 text-serie" />{t().nome}</h2>
          <p class="mt-2"><span class="numero text-4xl font-bold">{quantia(t().valor, props.unidade, geral())}</span><Show when={props.unidade === "cem"}><span class="text-muted-foreground"> de cada R$ 100</span></Show></p>
        </Show>
        <p class={`text-sm text-muted-foreground ${props.comTitulo ? "mt-2" : ""}`}>{t().frase}</p>
      </div>
      <Show when={t().variacao !== null}>
        <p class="text-sm">
          <Show when={props.unidade === "cem"} fallback={<><span class="font-semibold">{sinal(t().variacao!)}</span> desde 2024, já sem a inflação.</>}>
            Em 2024, eram <span class="font-semibold">{quantia(t().serie[passado()], "cem", props.totais[passado()])}</span> de cada R$ 100.
          </Show>
        </p>
      </Show>
      <Historia anos={props.anos} valores={t().serie} totais={props.totais} unidade={props.unidade} cor={props.lado === "veio" && t().id === "emprestimos" ? "var(--verde)" : undefined} />
      <div>
        <h3 class="mb-3 font-semibold">O que tem dentro</h3>
        <Itens itens={t().itens} total={t().valor} geral={geral()} unidade={props.unidade} />
      </div>
      <div class="flex flex-wrap gap-2">
        <a href={`/tema/${props.lado}/${t().id}`} class="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground outline-offset-2 outline-ring hover:opacity-90 focus-visible:outline-2">Ver a ficha completa</a>
        <Show when={props.lado === "foi"}><Cobrar assunto={t().nome} pergunta={t().pergunta} /></Show>
      </div>
    </div>
  );
}

/** A tela principal: a nota cortada, a lista de temas em ordem e o resumo do tema escolhido. */
export function Painel(props: { lado: Lado; titulo: string; apoio: string; temas: Tema[]; anos: number[]; total: number; destaque: number; marco?: string }) {
  const [unidade, setUnidade] = usarUnidade();
  /** Total de cada ano, para medir a parte de cada tema. */
  const totais = props.anos.map((_, k) => props.temas.reduce((s, t) => s + t.serie[k], 0));
  const [aberto, setAberto] = createSignal<string | null>(null);
  const mostrado = () => props.temas.find((t) => t.id === aberto()) ?? props.temas[0];
  const maior = () => Math.max(...props.temas.map((t) => t.valor));
  const verde = (id: string) => props.lado === "veio" && id === "emprestimos";
  const pedacos = (): Pedaco[] => {
    const frente = props.temas.slice(0, props.destaque);
    return [
      ...frente.map((t) => ({ id: t.id, nome: t.curto, valor: t.valor, tom: verde(t.id) ? "verde" as const : "nota" as const })),
      { id: "", nome: "Todo o resto", valor: props.total - frente.reduce((s, t) => s + t.valor, 0), tom: "clara" as const },
    ];
  };
  const abrir = (id: string) => {
    setAberto(id);
    requestAnimationFrame(() => document.getElementById(`linha-${id}`)?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  return (
    <div>
      <header class="max-w-4xl">
        <h1 class="text-[1.750rem] leading-[1.120] font-bold tracking-tight sm:text-4xl">{props.titulo}</h1>
        <p class="mt-2 text-base text-muted-foreground">{props.apoio}</p>
      </header>
      <div class="mt-5"><Cedula pedacos={pedacos()} aoTocar={abrir} descricao="O dinheiro do ano, dividido" /></div>

      <div class="mt-7 mb-3 flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-muted-foreground"><span class="numero text-2xl font-bold text-foreground">{unidade() === "pessoa" ? quantia(props.total, "pessoa", props.total) : moeda(props.total)}</span> {{ cem: "em 2025, como se fossem R$ 100", total: "em 2025", pessoa: "por brasileiro, por mês" }[unidade()]}</p>
        <Unidades valor={unidade()} mudar={setUnidade} />
      </div>

      <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
        <ol class="overflow-hidden rounded-2xl bg-card">
          <For each={props.temas}>{(t, i) => (
            <li id={`linha-${t.id}`} class="scroll-mt-20 border-b last:border-0">
              <button type="button" aria-expanded={aberto() === t.id} onClick={() => setAberto(aberto() === t.id ? null : t.id)}
                class={`grid w-full grid-cols-[2.500rem_minmax(0,1fr)_6rem] items-center gap-x-3 px-4 py-3 text-left -outline-offset-2 outline-ring hover:bg-accent focus-visible:outline-2 ${mostrado().id === t.id ? "lg:bg-nota/10 lg:shadow-[inset_4px_0_0_var(--nota)]" : ""}`}>
                <span class={`grid size-10 place-content-center rounded-lg ${verde(t.id) ? "bg-verde/15 text-verde" : "bg-serie/12 text-serie"}`}><Icone nome={t.id} /></span>
                <span class="min-w-0">
                  <span class="block text-[0.950rem] leading-snug font-medium">{t.nome}</span>
                  <span class="mt-2 block h-2.5 rounded-full bg-muted" aria-hidden="true">
                    <span class={`block h-full min-w-1.5 rounded-full ${verde(t.id) ? "bg-verde" : i() < props.destaque ? "bg-nota" : "bg-serie/60"}`} style={{ width: `${(t.valor / maior()) * 100}%` }} />
                  </span>
                </span>
                <span class="text-right">
                  <span class="numero block text-lg font-semibold whitespace-nowrap">{quantia(t.valor, unidade(), props.total)}</span>
                  <span class="block text-sm text-muted-foreground tabular-nums">{unidade() === "cem" ? moeda(t.valor) : pct(t.parte, 0)}</span>
                </span>
              </button>
              <Show when={aberto() === t.id}>
                <div class="px-4 pt-1 pb-5 lg:hidden"><Resumo tema={t} anos={props.anos} totais={totais} unidade={unidade()} lado={props.lado} /></div>
              </Show>
              <Show when={props.marco && i() === props.destaque - 1}>
                <p class="border-t border-dashed border-nota/50 bg-nota/8 px-4 py-2 text-sm font-medium">{props.marco}</p>
              </Show>
            </li>
          )}</For>
        </ol>
        <aside class="sticky top-20 hidden rounded-2xl bg-card p-6 lg:block" aria-live="polite" aria-label="Resumo do tema escolhido">
          <Show when={mostrado()} keyed>{(t) => <Resumo tema={t} anos={props.anos} totais={totais} unidade={unidade()} lado={props.lado} comTitulo />}</Show>
        </aside>
      </div>
    </div>
  );
}
