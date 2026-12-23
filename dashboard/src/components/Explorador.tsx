import { createMemo, createResource, createSignal, For, type JSX, onCleanup, onMount, Show } from "solid-js";
import { Bloco } from "@/components/Cartoes";
import { Mapa } from "@/components/Mapa";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { moeda, pct, sinal } from "@/lib/formato";
import { agrupar, ANO, type Base, type Filtro, filtrar, type Item, totais } from "@/lib/explorar";

export interface Visao { id: string; nome: string; niveis: [dim: string, rotulo: string][] }

/** Caminho no endereço (#area/10/301): o botão voltar funciona e o link pode ser compartilhado. */
function lerHash(visoes: Visao[]) {
  const [id, ...cods] = location.hash.slice(1).split("/").map(decodeURIComponent);
  const visao = visoes.find((v) => v.id === id) ?? visoes[0];
  return { visao: visao.id, cods: cods.slice(0, visao.niveis.length) };
}

export function Explorador(props: {
  carregar: () => Promise<Base>;
  visoes: Visao[];
  /** Nome do valor ("Pago") e da razão sobre a base ("do autorizado"). */
  valor: string;
  razao: string;
  /** Dimensão usada no quadro do que mais mudou. */
  mudancas: [dim: string, titulo: string];
  indicadores: (base: Base, filtros: Filtro[]) => JSX.Element;
}) {
  const [base] = createResource(props.carregar);
  const [estado, setEstado] = createSignal(lerHash(props.visoes));
  const sincronizar = () => setEstado(lerHash(props.visoes));
  onMount(() => addEventListener("hashchange", sincronizar));
  onCleanup(() => removeEventListener("hashchange", sincronizar));
  const [todos, setTodos] = createSignal(false);
  const ir = (visao: string, cods: string[]) => {
    setTodos(false);
    location.hash = [visao, ...cods].map(encodeURIComponent).join("/");
    scrollTo({ top: 0 });
  };
  const LIMITE = 10;

  const visao = () => props.visoes.find((v) => v.id === estado().visao)!;
  const filtros = createMemo<Filtro[]>(() => estado().cods.map((cod, i) => ({ dim: visao().niveis[i][0], cod })));
  /** Nível mostrado; no último nível escolhido, continua na mesma lista. */
  const nivel = () => Math.min(filtros().length, visao().niveis.length - 1);

  return (
    <Show when={base()} fallback={<p class="py-10 text-center text-sm text-muted-foreground" role="status">{base.error ? String(base.error.message) : "Carregando os dados…"}</p>}>
      {(b) => {
        const itens = createMemo(() => agrupar(b(), filtros().slice(0, nivel()), visao().niveis[nivel()][0]));
        const total = createMemo(() => totais(filtrar(b().atual, filtros().slice(0, nivel()))));
        const maior = () => Math.max(1, ...itens().map((i) => i.v));
        const mudancas = createMemo(() => {
          const todos = agrupar(b(), filtros(), props.mudancas[0]).map((i) => ({ ...i, delta: i.v - i.antes }));
          todos.sort((x, y) => y.delta - x.delta);
          return { subiu: todos.filter((i) => i.delta > 0).slice(0, 4), caiu: todos.filter((i) => i.delta < 0).reverse().slice(0, 4) };
        });
        const trilha = () => filtros().map((f) => b().dims[f.dim]?.[f.cod] ?? f.cod);
        const ultimo = () => filtros().length >= visao().niveis.length - 1;

        return (
          <div class="space-y-4">
            <nav aria-label="Caminho" class="flex flex-wrap items-center gap-x-2 text-sm">
              <button type="button" class="min-h-11 min-w-11 text-left font-medium underline-offset-4 hover:underline" onClick={() => ir(visao().id, [])}>Tudo</button>
              <For each={trilha()}>{(nome, i) => (
                <>
                  <span class="text-muted-foreground" aria-hidden="true">›</span>
                  <button type="button" class="min-h-11 text-left underline-offset-4 hover:underline aria-[current]:font-semibold"
                    aria-current={i() === trilha().length - 1 ? "page" : undefined}
                    onClick={() => ir(visao().id, estado().cods.slice(0, i() + 1))}>{nome}</button>
                </>
              )}</For>
            </nav>

            <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">{props.indicadores(b(), filtros())}</div>

            <Tabs value={visao().id} onChange={(id) => id !== visao().id && ir(id, [])}>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm text-muted-foreground">Ver por</span>
                <TabsList class="h-12">
                  <For each={props.visoes}>{(v) => <TabsTrigger value={v.id} class="min-h-11 px-3">{v.nome}</TabsTrigger>}</For>
                  <TabsIndicator />
                </TabsList>
              </div>
            </Tabs>

            <Bloco titulo="Mapa" nota="A área de cada bloco é o valor. Toque em um bloco para abrir.">
              <Mapa itens={itens()} abrir={filtros().length < visao().niveis.length - 1 ? (cod) => ir(visao().id, [...estado().cods, cod]) : undefined} />
            </Bloco>

            <Bloco titulo={`Por ${visao().niveis[nivel()][1].toLowerCase()}`}
              nota={`${props.valor} em ${ANO}. A variação compara com ${ANO - 1}, já descontada a inflação.${ultimo() ? "" : " Toque em uma linha para abrir."}`}>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead class="pl-0">{visao().niveis[nivel()][1]}</TableHead>
                    <TableHead class="text-right">{props.valor}</TableHead>
                    <TableHead class="hidden text-right sm:table-cell">Parte</TableHead>
                    <TableHead class="hidden text-right sm:table-cell">sobre {ANO - 1}</TableHead>
                    <TableHead class="hidden pr-0 text-right md:table-cell">{props.razao}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <For each={todos() ? itens() : itens().slice(0, LIMITE)}>{(item: Item) => {
                    const abre = () => filtros().length < visao().niveis.length - 1;
                    return (
                      <TableRow class={abre() ? "cursor-pointer" : ""} onClick={() => abre() && ir(visao().id, [...estado().cods, item.cod])}>
                        <TableCell class="w-full min-w-36 py-3 pl-0 whitespace-normal">
                          <Show when={abre()} fallback={<span class="font-medium">{item.nome}</span>}>
                            <button type="button" class="min-h-11 text-left font-medium underline-offset-4 hover:underline">{item.nome} <span class="text-muted-foreground" aria-hidden="true">›</span></button>
                          </Show>
                          <div class="mt-1.5 h-2 rounded-full bg-muted" aria-hidden="true">
                            <div class="h-full rounded-full bg-serie" style={{ width: `${Math.max(0, (item.v / maior()) * 100)}%` }} />
                          </div>
                        </TableCell>
                        <TableCell class="text-right align-top tabular-nums">
                          <div class="pt-1 font-semibold">{moeda(item.v)}</div>
                          <div class="text-xs text-muted-foreground sm:hidden">{total().v > 0 ? pct(item.v / total().v) : ""}</div>
                          <div class="text-xs text-muted-foreground sm:hidden">{item.variacao === null ? "" : `${sinal(item.variacao)} no ano`}</div>
                        </TableCell>
                        <TableCell class="hidden pt-4 text-right align-top text-muted-foreground tabular-nums sm:table-cell">{total().v > 0 ? pct(item.v / total().v) : "—"}</TableCell>
                        <TableCell class="hidden pt-4 text-right align-top tabular-nums sm:table-cell">{item.variacao === null ? "—" : sinal(item.variacao)}</TableCell>
                        <TableCell class="hidden pt-4 pr-0 text-right align-top text-muted-foreground tabular-nums md:table-cell">{item.base > 0 && item.v / item.base <= 3 ? pct(item.v / item.base, 0) : "—"}</TableCell>
                      </TableRow>
                    );
                  }}</For>
                </TableBody>
              </Table>
              <Show when={itens().length > LIMITE}>
                <button type="button" class="mt-3 min-h-11 w-full rounded-md border text-sm font-medium hover:bg-accent"
                  aria-expanded={todos()} onClick={() => setTodos(!todos())}>
                  {todos() ? `Mostrar só os ${LIMITE} maiores` : `Ver todos os ${itens().length}`}
                </button>
              </Show>
            </Bloco>

            <Bloco titulo={props.mudancas[1]} nota={`Maiores diferenças em reais sobre ${ANO - 1}, já descontada a inflação, dentro do recorte acima.`}>
              <div class="grid gap-6 sm:grid-cols-2">
                <For each={[["▲ Subiram", mudancas().subiu], ["▼ Caíram", mudancas().caiu]] as const}>{([titulo, lista]) => (
                  <div>
                    <h3 class="mb-2 text-sm font-semibold">{titulo}</h3>
                    <ul class="divide-y">
                      <For each={lista} fallback={<li class="py-2 text-sm text-muted-foreground">Nenhum.</li>}>{(i) => (
                        <li class="flex gap-3 py-2 text-sm">
                          <span class="flex-1">{i.nome}</span>
                          <span class="font-semibold whitespace-nowrap tabular-nums">{i.delta > 0 ? "+" : ""}{moeda(i.delta)}</span>
                        </li>
                      )}</For>
                    </ul>
                  </div>
                )}</For>
              </div>
            </Bloco>
          </div>
        );
      }}
    </Show>
  );
}
