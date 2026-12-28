import { For, Show } from "solid-js";
import { reais, TEXTO } from "@/lib/contas";
import { acordo, briga, combina, faltaDe, IDS, juntar, pcTexto, type Pessoa } from "@/lib/desafio";

/** As propostas lado a lado. Com `eu`, a primeira pessoa é quem está jogando. */
export default function Comparar(p: { pessoas: Pessoa[]; eu?: boolean }) {
  const pior = () => briga(p.pessoas), ac = () => acordo(p.pessoas), varios = () => p.pessoas.length > 1;
  return (
    <div class="comparar">
      <Show when={p.eu && varios()}>
        <ul class="combina">
          <For each={p.pessoas.slice(1)}>{(o) => { const c = () => combina(p.pessoas[0]!.conta, o.conta); return (
            <li><b>{c()}%</b><span>de acordo com {o.nome}</span><i style={{ width: `${c()}%` }} /></li>
          ); }}</For>
        </ul>
        <p class="miudo">Do dinheiro que vocês mudaram, é a parte que foi para o mesmo lado.</p>
      </Show>
      <Show when={varios() && pior()}>{(id) => <p><b>Maior discordância:</b> {TEXTO[id()]!.nome}. {p.pessoas.map((o) => `${o.nome}: ${pcTexto(o.conta[id()]!)}`).join("; ")}.</p>}</Show>
      <Show when={varios() && ac().cortes.length}><p><b>Todo mundo cortou:</b> {juntar(ac().cortes)}.</p></Show>
      <Show when={varios() && ac().intocados.length}><p><b>Ninguém mexeu:</b> {juntar(ac().intocados)}.</p></Show>
      <div class="rolar" tabindex="0" role="region" aria-label="Tabela das propostas">
        <table class="propostas">
          <thead><tr><th scope="col">Proposta</th><For each={p.pessoas}>{(o) => <th scope="col">{o.nome}</th>}</For></tr></thead>
          <tbody><For each={IDS}>{(id) => (
            <tr classList={{ pior: varios() && pior() === id }}><th scope="row">{TEXTO[id]!.nome}</th><For each={p.pessoas}>{(o) => <td classList={{ mudou: o.conta[id] !== 100 }}>{pcTexto(o.conta[id]!)}</td>}</For></tr>
          )}</For></tbody>
          <tfoot><tr><th scope="row">Resultado</th><For each={p.pessoas}>{(o) => <td>{faltaDe(o.conta) <= 0 ? "fechou" : <>falta {reais(faltaDe(o.conta))}</>}</td>}</For></tr></tfoot>
        </table>
      </div>
    </div>
  );
}
