import { For, Show } from "solid-js";
import { Barra, Cartao, Colunas, corDe, Escolha } from "./Pecas";
import { Fluxo } from "./Fluxo";
import { anos, bi, cascata, cem, DESTINOS, historia, linha, moeda, vezes, type Id } from "@/lib/dre";
import { usarPeriodo } from "@/lib/periodo";

const CURTA: Id[] = ["receita", "repasses", "liquida", "primario", "juros", "resultado"];
const mes = (m: string) => { const [a, n] = m.split("-"); return `${["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"][+n - 1]} de ${a}`; };

export function Resumo() {
  const { periodo: p, escolher } = usarPeriodo();
  const v = (id: Id) => p().linhas[id].v;
  const busca = () => (p().id === "2025" ? "" : `?ano=${p().id}`);
  const quando = () => (p().id === "2026" ? "Em 2026, até setembro," : `Em ${p().id},`);
  const saiu = () => DESTINOS.reduce((s, id) => s + Math.abs(v(id)), 0);
  const gastosUniao = () => v("primario") - v("liquida");
  // a cascata curta junta todos os gastos numa linha só
  const linhas = () => {
    const c = cascata(p());
    return CURTA.flatMap((id) => {
      const l = linha(id), x = { nome: l.nome, empresa: l.empresa, valor: v(id), de: c[id][0], ate: c[id][1], cor: corDe(l, v(id)), total: !!l.total, id };
      return id === "liquida" ? [x, { nome: "Gastos do governo", empresa: "Despesas", valor: gastosUniao(), de: v("liquida"), ate: v("primario"), cor: "var(--linha-forte)", total: false, id: "inss" as Id }] : [x];
    });
  };
  const min = () => Math.min(0, ...linhas().flatMap((l) => [l.de, l.ate])), max = () => v("receita");
  return (
    <>
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="max-w-3xl text-[1.750rem] leading-tight font-medium tracking-tight text-balance sm:text-4xl">
            {quando()} entraram {moeda(v("receita"))} e {v("resultado") < 0 ? "faltaram" : "sobraram"} <span class="whitespace-nowrap">{moeda(Math.abs(v("resultado")))}.</span>
          </h1>
          <p class="mt-2 max-w-2xl text-suave">As contas do governo federal, no formato que uma empresa usa para mostrar se deu lucro ou prejuízo.</p>
        </div>
        <Escolha valor={p().id} onTroca={escolher} />
      </div>

      <Cartao class="mt-6" titulo="O caminho do dinheiro" apoio="À esquerda, de onde veio. À direita, para onde foi. Toque em um destino para abrir.">
        <Fluxo periodo={p()} busca={busca()} />
      </Cartao>

      <div class="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <Cartao titulo="Do que entrou ao que faltou" apoio="Em R$ bilhões" acao={<a data-periodo href="/dre/completa/" class="botao">Ver DRE completa</a>}>
          <ol class="mt-4 divide-y divide-linha">
            <For each={linhas()}>{(l) => (
              <li class="py-3">
                <div class={`flex items-baseline justify-between gap-3 ${l.total ? "font-semibold" : ""}`}>
                  <span>{l.nome}</span>
                  <span class={`tabular-nums ${l.total && l.valor < 0 ? "text-falta" : ""}`}>{bi(l.valor)}</span>
                </div>
                <Barra class="mt-2 h-2.5" de={l.de} ate={l.ate} min={min()} max={max()} cor={l.cor} />
              </li>
            )}</For>
          </ol>
        </Cartao>

        <div class="grid gap-4">
          <Cartao titulo="Resultado, ano a ano" apoio="Descontada a inflação, em reais de 2025">
            <p class="mt-3 text-3xl font-medium tracking-tight tabular-nums">{moeda(historia.resultado[Math.max(0, anos.indexOf(+p().id))] && p().id !== "2026" ? historia.resultado[anos.indexOf(+p().id)] : historia.resultado.at(-1)!)}</p>
            <p class="mb-5 text-sm text-suave">em {p().id === "2026" ? "2025, último ano fechado" : p().id}</p>
            <Colunas anos={anos} valores={historia.resultado} atual={p().id === "2026" ? "2025" : p().id} cor={(x) => (x < 0 ? "var(--falta)" : "var(--entra)")} rotulo={moeda} />
          </Cartao>
          <Cartao titulo="Quanto o governo deve" apoio={`Dívida pública federal, ${mes(p().divida.mes)}`}>
            <p class="mt-3 text-3xl font-medium tracking-tight tabular-nums">{moeda(p().divida.v)}</p>
            <Show when={p().id !== "2026"} fallback={<p class="mt-1 text-sm text-suave">A comparação com a receita aparece quando o ano fechar.</p>}>
              <p class="mt-1 text-sm text-suave">É {vezes(p().divida.v / v("liquida"))} vezes o que ficou com a União no ano inteiro.</p>
            </Show>
          </Cartao>
        </div>
      </div>

      <Cartao class="mt-4" titulo="Para onde foi" apoio={`${moeda(saiu())}, contando os repasses e os juros`}>
        <div class="mt-5 flex h-3 gap-0.5" aria-hidden="true"><For each={DESTINOS}>{(id) => <span class="rounded-[3px]" style={{ flex: `${Math.abs(v(id))} 1 0`, background: linha(id).cor }} />}</For></div>
        <div class="mt-5 rounded-xl bg-fundo p-1">
          <div class="flex px-3 py-2 text-xs font-medium text-suave sm:px-4"><span class="flex-1">Destino</span><span class="w-24 text-right">De cada R$ 100</span><span class="w-24 text-right sm:w-32">R$ bilhões</span></div>
          <ul class="divide-y divide-linha rounded-lg bg-cartao shadow-cartao">
            <For each={[...DESTINOS].sort((a, b) => Math.abs(v(b)) - Math.abs(v(a)))}>{(id) => (
              <li><a href={`/dre/completa/${busca()}#${id}`} class="flex min-h-13 items-center px-3 text-sm font-medium hover:bg-fundo sm:px-4">
                <span class="flex flex-1 items-center gap-2.5"><span class="size-2.5 shrink-0 rounded-full" style={{ background: linha(id).cor }} aria-hidden="true" />{linha(id).nome}</span>
                <span class="w-16 text-right tabular-nums sm:w-24">{cem(Math.abs(v(id)), saiu())}</span><span class="w-20 text-right tabular-nums sm:w-32">{bi(Math.abs(v(id)))}</span>
              </a></li>
            )}</For>
          </ul>
        </div>
      </Cartao>
    </>
  );
}
