import { createSignal, onMount, Show } from "solid-js";
import Maioria from "./Maioria";
import { ligado, voltar } from "@/lib/social";

export default function Todos() {
  const [liga, setLiga] = createSignal<boolean>();
  onMount(async () => { if (ligado()) await voltar(); setLiga(ligado()); });
  return (
    <Show when={liga() !== undefined}>
      <Show when={liga()} fallback={<div class="maioria"><h1>A conta de todo mundo vem aí</h1><p>Logo vai dar para somar a sua proposta e ver o que a maioria cortaria.</p><div class="acoes"><a class="botao cheio" href="/jogo/">Tentar fechar a conta</a></div></div>}>
        <p class="faixa">Dados de exemplo: estas pessoas e estes votos são inventados</p><Maioria pagina />
      </Show>
    </Show>
  );
}
