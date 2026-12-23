import { createMemo, createResource, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Icone } from "@/components/Icone";
import { Dialog, DialogContent, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { moeda } from "@/lib/formato";

interface Achado { nome: string; tema: string; id: string; lado: "foi" | "veio"; valor: number }
const simples = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const SUGESTOES = ["Bolsa Família", "Estradas", "Merenda", "Vacinas", "Imposto de Renda", "Juros"];

/** Busca em todos os temas e itens. Abre pelo topo ou pela barra de baixo (evento "abrir-busca"). */
export function Busca() {
  const [aberta, setAberta] = createSignal(false);
  const [texto, setTexto] = createSignal("");
  const [indice] = createResource(aberta, async () => (await fetch("/busca.json")).json() as Promise<Achado[]>);
  onMount(() => {
    const abrir = () => setAberta(true);
    document.addEventListener("abrir-busca", abrir);
    onCleanup(() => document.removeEventListener("abrir-busca", abrir));
  });
  const achados = createMemo(() => {
    const palavras = simples(texto()).split(/\s+/).filter(Boolean);
    if (!palavras.length || !indice()) return [];
    return indice()!.filter((a) => { const alvo = simples(`${a.nome} ${a.tema}`); return palavras.every((p) => alvo.includes(p)); }).slice(0, 12);
  });
  return (
    <>
      <button type="button" onClick={() => setAberta(true)} class="hidden min-h-11 w-full max-w-md items-center gap-2 rounded-lg bg-secondary px-3 text-left text-sm text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2 lg:flex">
        <Icone nome="buscar" class="size-4" />Buscar um gasto ou imposto
      </button>
      <Dialog open={aberta()} onOpenChange={(v) => { setAberta(v); if (!v) setTexto(""); }}>
        <DialogPortal>
          <DialogContent class="top-4 max-h-[calc(100dvh-2rem)] translate-y-0 content-start overflow-y-auto p-4 sm:top-[12vh] sm:p-6">
            <DialogTitle class="pr-8">O que você quer encontrar?</DialogTitle>
            <input type="search" autofocus value={texto()} onInput={(e) => setTexto(e.currentTarget.value)} aria-label="Buscar" placeholder="Ex.: remédios"
              class="min-h-12 w-full rounded-lg border bg-card px-4 text-base outline-ring focus-visible:outline-2" />
            <Show when={texto().trim()} fallback={
              <div class="flex flex-wrap gap-2"><For each={SUGESTOES}>{(s) => <button type="button" class="min-h-11 rounded-full bg-secondary px-4 text-sm font-medium hover:bg-accent" onClick={() => setTexto(s)}>{s}</button>}</For></div>
            }>
              <Show when={achados().length} fallback={<p class="text-sm text-muted-foreground" role="status">{indice.loading ? "Buscando…" : "Nada com esse nome. Tente uma palavra mais curta, como “saúde” ou “luz”."}</p>}>
                <ul class="divide-y">
                  <For each={achados()}>{(a) => (
                    <li><a href={`/tema/${a.lado}/${a.id}`} class="flex min-h-14 items-center gap-3 py-2 outline-ring hover:bg-accent focus-visible:outline-2">
                      <span class="grid size-9 shrink-0 place-content-center rounded-lg bg-serie/12 text-serie"><Icone nome={a.id} /></span>
                      <span class="min-w-0 flex-1"><span class="block text-sm leading-snug font-medium">{a.nome}</span><span class="block text-xs text-muted-foreground">{a.lado === "foi" ? "Gasto" : "Arrecadação"}{a.nome === a.tema ? "" : ` em ${a.tema}`}</span></span>
                      <span class="text-sm font-semibold whitespace-nowrap tabular-nums">{moeda(a.valor)}</span>
                    </a></li>
                  )}</For>
                </ul>
              </Show>
            </Show>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </>
  );
}
