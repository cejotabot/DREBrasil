import { createSignal, For, onMount, Show } from "solid-js";
import Palavra from "./Palavra";
import { GASTOS, reais, TEXTO, TOTAL, type Gasto, type Item } from "@/lib/contas";

const soma = (l: Item[]) => l.reduce((a, i) => a + i.v, 0);
/** Altura mínima para a menor palavra ter 15 px sem perder a proporção. */
const minimo = (l: Item[]) => `${Math.ceil((15 * soma(l)) / Math.min(...l.map((i) => i.v)))}px`;

export function Fixa(p: { itens: Item[] }) {
  return (
    <ul class="pilha" style={{ "min-height": minimo(p.itens) }}>
      <For each={p.itens}>{(i) => (
        <li class="linha" style={{ "flex-grow": i.v }}>
          <Palavra t={i.palavra} /><span class="sr-only">{i.palavra}</span><span class="valor">{reais(i.v)}</span>
        </li>
      )}</For>
    </ul>
  );
}

/** Pilha dos gastos: começa com todas iguais e estica até o tamanho de verdade. Tocar abre a palavra. */
export default function Pilha() {
  const [pronta, setPronta] = createSignal(false), [aberta, setAberta] = createSignal<Gasto>();
  let caixa!: HTMLDialogElement;
  const media = soma(GASTOS) / GASTOS.length;
  onMount(() => setTimeout(() => setPronta(true), 350));
  const abrir = (g: Gasto) => { setAberta(g); caixa.showModal(); caixa.scrollTop = 0; };
  return (
    <>
      <ul class="pilha estica">
        <For each={GASTOS}>{(g) => (
          <li class="linha" style={{ "flex-grow": pronta() ? g.v : media }}>
            <Palavra t={g.palavra} /><span class="valor">{reais(g.v)}</span>
            <button type="button" class="toque" onClick={() => abrir(g)} aria-label={`${TEXTO[g.id]!.nome}, ${reais(g.v)}. Ver o que tem dentro`} />
          </li>
        )}</For>
      </ul>
      <dialog ref={caixa} class="dentro" aria-label="O que tem dentro" onClick={(e) => e.target === caixa && caixa.close()}>
        <Show when={aberta()} keyed>{(g) => (
          <div class="dentro-caixa">
            <div class="topo">
              <h2>{TEXTO[g.id]!.nome}: {reais(g.v)}</h2>
              <button type="button" class="botao" onClick={() => caixa.close()}>Fechar</button>
            </div>
            <p class="parte">De cada R$ 100 gastos, {((g.v / TOTAL) * 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} foram para cá.</p>
            <p>{TEXTO[g.id]!.oque}</p>
            <Show when={g.itens.length} fallback={<div class="pilha"><div class="linha" style={{ "flex-grow": 1 }}><Palavra t={g.palavra} /></div></div>}><Fixa itens={g.itens} /></Show>
          </div>
        )}</Show>
      </dialog>
    </>
  );
}
