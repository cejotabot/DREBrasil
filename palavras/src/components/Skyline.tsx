import { For, Show } from "solid-js";
import { INFO } from "@/lib/cidades";
import { LETRAS } from "@/lib/contas";
import { notas, type Montada } from "@/lib/regras-cidade";

/** A cidade em pé: cada palavra é um prédio, e a altura são os pontos. */
export default function Skyline(p: { m: Montada; vagas?: number[] }) {
  return (
    <ul class="skyline">
      <For each={INFO}>{(i, a) => {
        const l = LETRAS[i.palavra]!, c = () => p.m[a()], falta = () => p.vagas?.includes(a());
        return (
          <li classList={{ vaga: falta() }}>
            <div class="terreno"><Show when={!falta()}><svg style={{ height: `${Math.max(1, notas(p.m)[a()]!)}%` }} viewBox={`0 0 ${l.h} ${l.w}`} preserveAspectRatio="none" aria-hidden="true"><path transform={`translate(0 ${l.w}) rotate(-90)`} d={l.d} /></svg></Show></div>
            <b>{falta() ? "?" : notas(p.m)[a()]}</b><span><span class="sr-only">{i.nome}: </span>{falta() ? i.nome : c()?.n ?? "ficou sem"}</span>
          </li>
        );
      }}</For>
    </ul>
  );
}
