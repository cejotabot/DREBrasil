import { createSignal, Show } from "solid-js";
import Conta from "./Conta";
import { frase, resumir } from "@/lib/cartaz";
import { faltaDe, jeito, pcTexto } from "@/lib/desafio";
import { mudaConstituicao } from "@/lib/maioria";
import type { Proposta } from "@/lib/social";

/** Uma proposta por vez. Termina sozinha depois da última. */
export default function Votacao(p: { propostas: Proposta[]; doGrupo?: boolean; votar: (id: string, sim: boolean | undefined) => void; fim: () => void }) {
  const [i, setI] = createSignal(0);
  let titulo!: HTMLHeadingElement;
  const vota = (sim: boolean | undefined) => {
    p.votar(p.propostas[i()]!.id, sim);
    if (i() + 1 >= p.propostas.length) return p.fim();
    setI(i() + 1); titulo.closest("dialog")!.scrollTop = 0; titulo.focus();
  };
  return (
    <Show when={p.propostas[i()]} keyed>{(q) => (
      <div class="votacao">
        <h2 ref={titulo} tabindex="-1">{p.doGrupo ? "Você aprova esta proposta?" : `Proposta ${i() + 1} de ${p.propostas.length}. Passa?`}</h2>
        <p>{p.doGrupo ? "Quem te mandou quer saber se ela passaria com o seu voto." : "Alguém fechou a conta assim. Você não sabe quem, e a pessoa não sabe que é você."}</p>
        <Conta conta={q.conta} />
        <p class="frase">{frase(resumir(q.conta, faltaDe(q.conta)), true)}</p>
        <p>O que entra: {pcTexto(q.conta.receita!)}. Jeito: {jeito(q.conta)}. {mudaConstituicao(q.conta) ? "Mexe no que a Constituição protege: precisa de 60% dos votos." : "Precisa de mais da metade dos votos."}</p>
        <div class="urna">
          <button type="button" class="botao" onClick={() => vota(false)}>Não passa</button>
          <button type="button" class="botao" onClick={() => vota(true)}>Passa</button>
          <Show when={!p.doGrupo}><button type="button" class="pular" onClick={() => vota(undefined)}>Pular</button></Show>
        </div>
      </div>
    )}</Show>
  );
}
