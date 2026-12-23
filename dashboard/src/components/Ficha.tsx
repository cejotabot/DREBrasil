import { createSignal, For, Show } from "solid-js";
import { Cedula, type Pedaco } from "@/components/Cedula";
import { Cobrar } from "@/components/Cobrar";
import { Historia } from "@/components/Historia";
import { Icone } from "@/components/Icone";
import { Itens } from "@/components/Itens";
import { Unidades, usarUnidade } from "@/components/Unidades";
import { deCem, moeda, pct, quantia, sinal } from "@/lib/formato";
import type { Lado, Tema } from "@/lib/temas";

type Vizinho = { id: string; nome: string } | undefined;
const LIMITE = 8;

/** Uma frase sobre quem escolhe esse gasto, a partir da maior parte. */
function quemDecide(d: NonNullable<Tema["decide"]>) {
  const [quem] = Object.entries(d).sort((a, b) => b[1] - a[1])[0];
  if (quem === "divida") return "É compromisso da dívida: o governo tem que pagar.";
  if (quem === "lei") return d.lei > 0.9 ? "Quase tudo é obrigatório por lei. O governo não pode cortar sem mudar a lei." : "A maior parte é obrigatória por lei, mas uma parte é escolha.";
  return "A maior parte é escolha do governo, ano a ano.";
}

/** Ficha completa de um tema, sempre na mesma ordem: quanto, como mudou, o que tem dentro, quem decide, quem responde. */
export function Ficha(props: { lado: Lado; tema: Tema; lugar: number; anos: number[]; totais: number[]; total: number; antes: number; orgao?: { cod: string; nome: string; metas: { cumpridas: number; avaliadas: number } }; anterior: Vizinho; proximo: Vizinho }) {
  const [unidade, setUnidade] = usarUnidade();
  const [todos, setTodos] = createSignal(false);
  const t = props.tema;
  const verde = props.lado === "veio" && t.id === "emprestimos";
  const volta = props.lado === "foi" ? { href: "/", nome: "Para onde foi" } : { href: "/de-onde-veio", nome: "De onde veio" };
  const pedacos = ([
    { id: "antes", nome: "", valor: props.antes, tom: "clara" }, { id: t.id, nome: t.curto, valor: t.valor, tom: verde ? "verde" : "nota" },
    { id: "depois", nome: "", valor: props.total - props.antes - t.valor, tom: "clara" },
  ] as Pedaco[]).filter((p) => p.valor > 1);
  const itens = () => {
    if (todos() || t.itens.length <= LIMITE) return t.itens;
    return [...t.itens.slice(0, LIMITE), { nome: "Outros itens", valor: t.itens.slice(LIMITE).reduce((s, i) => s + i.valor, 0) }];
  };
  const PARTES = [["lei", "Obrigatório por lei", "bg-tinta dark:bg-[#6f8cab]"], ["divida", "Dívida", "bg-nota"], ["governo", "Escolha do governo", "bg-cobrar"], ["emendas", "Emendas de deputados e senadores", "bg-tipo-3"]] as const;
  return (
    <article>
      <a href={volta.href} class="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-muted-foreground underline-offset-4 hover:underline">‹ {volta.nome}</a>
      <header class="mt-1 max-w-3xl">
        <h1 class="flex items-start gap-3 text-[1.750rem] leading-[1.120] font-bold tracking-tight sm:text-5xl">
          <Icone nome={t.id} class={`mt-0.5 size-7 shrink-0 sm:mt-1 sm:size-10 ${verde ? "text-verde" : "text-serie"}`} />{t.nome}
        </h1>
        <p class="mt-3 text-base text-muted-foreground sm:text-lg">{t.frase}</p>
      </header>

      <div class="mt-7 mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p class="numero text-5xl font-bold tracking-tight sm:text-6xl">{quantia(t.valor, unidade(), props.total)}</p>
          <p class="mt-1 text-muted-foreground">
            {unidade() === "cem"
              ? `de cada R$ 100 que ${props.lado === "foi" ? "o governo gastou" : "entraram"} em 2025. No total, ${moeda(t.valor)}.`
              : `${unidade() === "total" ? "em 2025" : "por brasileiro, por mês"}. São ${quantia(t.valor, "cem", props.total)} de cada R$ 100.`}
          </p>
        </div>
        <Unidades valor={unidade()} mudar={setUnidade} />
      </div>
      <Cedula pedacos={pedacos} baixa rotulos={false} descricao={`${t.nome}: ${deCem(t.parte)} de cada R$ 100`} />
      <p class="mt-2 text-sm text-muted-foreground">{t.id === "resto" ? "O que não coube nos outros grupos." : props.lugar === 1 ? `${props.lado === "foi" ? "O maior gasto" : "A maior fonte de dinheiro"} do ano.` : `${props.lugar}º ${props.lado === "foi" ? "maior gasto" : "maior valor"} do ano.`}</p>

      <div class="mt-10 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div class="min-w-0 space-y-5">
          <section class="rounded-2xl bg-card p-5 sm:p-6">
            <h2 class="text-xl font-semibold">O que tem dentro</h2>
            <div class="mt-5"><Itens itens={itens()} total={t.valor} geral={props.total} unidade={unidade()} /></div>
            <Show when={t.itens.length > LIMITE}>
              <button type="button" aria-expanded={todos()} onClick={() => setTodos(!todos())} class="mt-5 min-h-11 w-full rounded-lg bg-secondary text-sm font-semibold outline-ring hover:bg-accent focus-visible:outline-2">{todos() ? "Mostrar só os maiores" : `Ver todos os ${t.itens.length} itens`}</button>
            </Show>
          </section>
          <section class="rounded-2xl bg-card p-5 sm:p-6">
            <h2 class="text-xl font-semibold">Como mudou</h2>
            <p class="mt-1 mb-4 text-sm text-muted-foreground">
              <Show when={unidade() === "cem"} fallback={<><Show when={t.variacao !== null}><span class="font-semibold text-foreground">{sinal(t.variacao!)}</span> desde 2024. </Show>Valores já sem a inflação.</>}>
                Quanto recebeu de cada R$ 100, ano a ano.
              </Show>
            </p>
            <Historia anos={props.anos} valores={t.serie} totais={props.totais} unidade={unidade()} alta cor={verde ? "var(--verde)" : undefined} />
          </section>
        </div>
        <div class="space-y-5">
          <Show when={t.decide}>{(d) => (
            <section class="rounded-2xl bg-card p-5 sm:p-6">
              <h2 class="text-xl font-semibold">Quem decide</h2>
              <p class="mt-1 text-sm text-muted-foreground">{quemDecide(d())}</p>
              <div class="mt-4 flex h-5 gap-0.5" aria-hidden="true"><For each={PARTES.filter(([k]) => d()[k] >= 0.005)}>{([k, , cor]) => <div class={`rounded-[3px] ${cor}`} style={{ flex: `${d()[k]} 1 0` }} />}</For></div>
              <ul class="mt-3 space-y-1.5 text-sm">
                <For each={PARTES.filter(([k]) => d()[k] >= 0.005)}>{([k, nome, cor]) => <li class="flex items-center gap-2"><span class={`size-3 shrink-0 rounded-[3px] ${cor}`} aria-hidden="true" /><span class="flex-1">{nome}</span><span class="font-semibold tabular-nums">{pct(d()[k], 0)}</span></li>}</For>
              </ul>
            </section>
          )}</Show>
          <Show when={props.lado === "foi"}>
            <section class="rounded-2xl border-2 border-cobrar bg-card p-5 sm:p-6">
              <h2 class="text-xl font-semibold">Quem responde por isso</h2>
              <Show when={props.orgao} fallback={<p class="mt-1 text-sm text-muted-foreground">Vários ministérios dividem este grupo.</p>}>{(o) => (
                <p class="mt-1 text-sm text-muted-foreground">
                  <a class="font-medium text-foreground underline underline-offset-4" href={`/equipe/${o().cod}`}>{o().nome}</a>
                  {o().metas.avaliadas ? `. Em 2024, cumpriu ${o().metas.cumpridas} das ${o().metas.avaliadas} metas que dá para conferir.` : "."}
                </p>
              )}</Show>
              <div class="mt-4 grid"><Cobrar assunto={t.nome} pergunta={t.pergunta} /></div>
            </section>
          </Show>
        </div>
      </div>

      <nav aria-label="Outros temas" class="mt-8 grid grid-cols-2 gap-3 text-sm">
        <Show when={props.anterior} fallback={<span />}>{(v) => <a href={`/tema/${props.lado}/${v().id}`} class="flex min-h-14 flex-col justify-center underline-offset-4 hover:underline"><span class="text-muted-foreground">Maior que este</span><span class="font-semibold">{v().nome}</span></a>}</Show>
        <Show when={props.proximo}>{(v) => <a href={`/tema/${props.lado}/${v().id}`} class="flex min-h-14 flex-col justify-center text-right underline-offset-4 hover:underline"><span class="text-muted-foreground">Menor que este</span><span class="font-semibold">{v().nome}</span></a>}</Show>
      </nav>
    </article>
  );
}
