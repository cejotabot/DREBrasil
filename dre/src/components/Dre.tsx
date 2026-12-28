import { createSignal, For, onMount, Show } from "solid-js";
import { Barra, Colunas, corDe, Escolha } from "./Pecas";
import { anos, bi, cascata, cem, historia, LINHAS, moeda, variacao, type Id } from "@/lib/dre";
import { usarPeriodo } from "@/lib/periodo";

const COL = "hidden text-right tabular-nums sm:block";
const GRADE = "grid grid-cols-[1.250rem_minmax(0,1fr)_auto] gap-x-2 sm:grid-cols-[1.250rem_minmax(0,1fr)_6rem_6rem_6rem] lg:grid-cols-[1.250rem_minmax(0,1fr)_minmax(0,1.1fr)_6rem_7rem_7rem]";

export function Dre() {
  const { periodo: p, escolher } = usarPeriodo();
  const [aberta, setAberta] = createSignal<Id | null>(null);
  onMount(() => {
    const abrir = () => { const id = location.hash.slice(1) as Id; if (LINHAS.some((l) => l.id === id)) { setAberta(id); requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "center" })); } };
    abrir(); addEventListener("hashchange", abrir);
  });
  const v = (id: Id) => p().linhas[id].v;
  const c = () => cascata(p());
  const min = () => Math.min(0, ...Object.values(c()).flat()), max = () => v("receita");
  const gasto = (id: Id) => (Math.abs(v(id) - v("liquida")) / v("liquida")) * 100;
  const reais = (n: number) => `R$ ${Math.round(n)}`;
  return (
    <>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-[1.750rem] leading-tight font-medium tracking-tight sm:text-4xl">DRE do governo federal</h1>
          <p class="mt-2 max-w-2xl text-suave">De cada R$ 100 que ficaram com a União, ela gastou {reais(gasto("primario"))} antes dos juros e {reais(gasto("resultado"))} contando os juros.</p>
        </div>
        <Escolha valor={p().id} onTroca={escolher} />
      </div>

      <div class="mt-6 rounded-xl bg-cartao shadow-cartao">
        <div class={`${GRADE} border-b border-linha px-3 py-3 text-xs font-medium text-suave sm:px-5`}>
          <span class="col-span-2">Toque em uma linha para abrir</span><span class="hidden lg:block" />
          <span class="text-right">R$ bilhões</span><span class={COL}>A cada R$ 100 *</span><span class={COL}>Variação **</span>
        </div>
        <ol>
          <For each={LINHAS}>{(l) => (
            <li id={l.id} class={`scroll-mt-20 border-linha not-last:border-b ${l.total ? "bg-realce" : ""} ${l.id === "resultado" ? "rounded-b-xl" : ""}`}>
              <button type="button" aria-expanded={aberta() === l.id} onClick={() => setAberta(aberta() === l.id ? null : l.id)} class={`${GRADE} w-full items-center px-3 text-left hover:bg-fundo sm:px-5 ${l.total ? "py-4 font-semibold" : "py-3"}`}>
                <svg class={`size-4 text-suave transition-transform motion-reduce:transition-none ${aberta() === l.id ? "rotate-90" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
                <span><span class="block leading-snug">{l.nome}</span><Show when={l.total}><span class="block text-xs font-normal text-suave">Numa empresa: {l.empresa.toLowerCase()}</span></Show></span>
                <Barra class="mr-6 hidden h-4 lg:block" de={c()[l.id][0]} ate={c()[l.id][1]} min={min()} max={max()} cor={corDe(l, v(l.id))} />
                <span class={`text-right tabular-nums ${l.total && v(l.id) < 0 ? "text-falta" : ""}`}>{bi(v(l.id))}</span>
                <span class={`${COL} font-normal text-suave`}>{cem(v(l.id), v("liquida"))}</span>
                <span class={`${COL} font-normal text-suave`}>{variacao(p().linhas[l.id].var)}</span>
                <Barra class="col-span-2 col-start-2 mt-2 h-2 lg:hidden sm:col-span-4" de={c()[l.id][0]} ate={c()[l.id][1]} min={min()} max={max()} cor={corDe(l, v(l.id))} />
              </button>
              <Show when={aberta() === l.id}>
                <div class="grid gap-6 px-3 pt-1 pb-6 sm:px-5 lg:grid-cols-2 lg:gap-10 lg:pl-12">
                  <div>
                    <p class="max-w-prose">{l.texto}</p>
                    <p class="mt-2 text-sm text-suave sm:hidden">A cada R$ 100 que ficaram com a União: R$ {cem(Math.abs(v(l.id)), v("liquida"))}. Variação sobre {p().contra}: {variacao(p().linhas[l.id].var)}.</p>
                    <Show when={p().linhas[l.id].itens.length}>
                      <div class="mt-4 rounded-xl bg-fundo p-1">
                        <p class="flex justify-between px-3 py-2 text-xs font-medium text-suave"><span>O que tem dentro</span><span>R$ bilhões</span></p>
                        <ul class="divide-y divide-linha rounded-lg bg-cartao text-sm shadow-cartao">
                          <For each={p().linhas[l.id].itens}>{([nome, valor, x]) => (
                            <li class="flex items-baseline justify-between gap-4 px-3 py-2.5"><span>{nome}</span><span class="text-right whitespace-nowrap tabular-nums"><span class="font-medium">{bi(valor)}</span><span class="ml-3 inline-block w-14 text-xs text-suave">{variacao(x)}</span></span></li>
                          )}</For>
                        </ul>
                      </div>
                    </Show>
                  </div>
                  <div>
                    <p class="mb-4 text-sm text-suave">Ano a ano, em reais de 2025. Em 2025: <span class="font-medium text-tinta">{moeda(l.total || l.id === "ajustes" ? historia[l.id].at(-1)! : Math.abs(historia[l.id].at(-1)!))}</span></p>
                    <Colunas alto={130} anos={anos} valores={historia[l.id].map((x) => (l.total || l.id === "ajustes" ? x : Math.abs(x)))} atual={p().id === "2026" ? undefined : p().id} cor={(x) => corDe(l, x)} rotulo={moeda} />
                  </div>
                </div>
              </Show>
            </li>
          )}</For>
        </ol>
      </div>
      <p class="mt-4 text-sm text-suave">* De cada R$ 100 que ficaram com a União. ** Sobre {p().contra}, já descontada a inflação. Nos resultados, compara o tamanho do que faltou ou sobrou. Um traço indica que não dá para comparar.</p>
    </>
  );
}
