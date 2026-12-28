import { For, Show, type JSX } from "solid-js";
import Palavra from "./Palavra";
import { GASTOS, RECEITA, reais, TOTAL } from "@/lib/contas";
import { pcTexto, type Conta as C } from "@/lib/desafio";

/** Uma conta parada em palavras gigantes, com a linha branca do que entrou. */
export default function Conta(p: { conta: C; alta?: boolean; lado?: (id: string) => JSX.Element; escolhida?: string; escolher?: (id: string) => void }) {
  const gasto = () => GASTOS.reduce((a, g) => a + (g.v * p.conta[g.id]!) / 100, 0), entrou = () => (RECEITA.v * p.conta.receita!) / 100;
  const parte = (v: number) => `${(v / Math.max(TOTAL, gasto(), entrou())) * 100}%`;
  return (
    <div class="conta" classList={{ alta: p.alta }}>
      <div class="entrou" style={{ height: parte(entrou()) }}><span>Entrou {reais(entrou())}</span></div>
      <div class="gastos">
        <For each={GASTOS}>{(g) => (
          <div class="linha-conta" classList={{ marcada: p.escolhida === g.id }} style={{ height: parte((g.v * p.conta[g.id]!) / 100) }}>
            <Palavra t={g.palavra} /><span>{p.lado ? p.lado(g.id) : pcTexto(p.conta[g.id]!)}</span>
            <Show when={p.escolher}><button type="button" class="toque" aria-label={`${g.palavra.toLowerCase()}: ver detalhes`} onClick={() => p.escolher!(g.id)} /></Show>
          </div>
        )}</For>
      </div>
      <div class="limite" style={{ top: parte(entrou()) }} />
    </div>
  );
}
