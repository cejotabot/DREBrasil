import { createSignal, Match, onMount, Show, Switch } from "solid-js";
import { Portal } from "solid-js/web";
import Maioria from "./Maioria";
import Votacao from "./Votacao";
import { lerConta, type Conta } from "@/lib/desafio";
import { comExemplo, entrar, jaVotei, ligado, minha, paraVotar, votar, voltar, type Proposta } from "@/lib/social";

type Passo = "votar" | "maioria" | "pedido" | "obrigado";
const mesma = (a: Conta | undefined, b: Conta) => !!a && Object.keys(b).every((k) => a[k] === b[k]);

/** O convite para somar a proposta e o que vem depois dele. Não aparece sem ?exemplo. */
export default function Social(p: { conta: Conta; fechou: boolean }) {
  const [liga, setLiga] = createSignal(false), [passo, setPasso] = createSignal<Passo>("votar"), [fila, setFila] = createSignal<Proposta[]>([]), [somada, setSomada] = createSignal<Conta>();
  let caixa!: HTMLDialogElement;
  onMount(async () => {
    if (!ligado()) return;
    setLiga(true); await voltar(); setSomada((await minha())?.conta);
    const pedido = lerConta(new URLSearchParams(location.search).get("voto") ?? "", "-");
    if (!pedido) return;
    // Ninguém vota na própria proposta nem duas vezes na mesma.
    const id = `link-${Object.values(pedido).join("-")}`;
    if (mesma(somada(), pedido)) return ir("maioria");
    if (await jaVotei(id)) return ir("obrigado");
    setFila([{ id, conta: pedido }]); ir("pedido");
  });
  const ir = (x: Passo) => { setPasso(x); if (!caixa.open) caixa.showModal(); caixa.scrollTop = 0; caixa.querySelector<HTMLElement>("h2")?.focus(); };
  const igual = () => mesma(somada(), p.conta);
  const somar = async () => { const c = { ...p.conta }; await entrar(c); setSomada(c); const l = await paraVotar(); setFila(l); ir(l.length ? "votar" : "maioria"); };
  return (
    <Show when={liga()}>
      <section class="somar">
        <h3 class="chama">E o resto do Brasil?</h3>
        <Show when={!igual()} fallback={<><p>A sua proposta já está na conta.</p><button type="button" class="botao cheio" onClick={() => ir("maioria")}>Ver a conta da maioria</button></>}>
          <Show when={p.fechou} fallback={<p><b>Feche a conta para entrar.</b> Só vale proposta que cabe no que o governo arrecada.</p>}>
            <p>Some a sua proposta, vote em três de outras pessoas e veja o que a maioria faria.</p>
            <button type="button" class="botao cheio" onClick={somar}>{somada() ? "Trocar a minha proposta" : "Somar a minha à conta do Brasil"}</button>
            <p class="miudo">Vai sem o seu nome.{somada() ? " Os votos da proposta anterior são zerados." : ""}</p>
          </Show>
        </Show>
      </section>
      {/* Fora da tela de resultado: o pedido de voto abre com ela fechada. */}
      <Portal><dialog ref={caixa} class="dentro social" aria-label="A conta de todo mundo">
        <p class="faixa">Dados de exemplo: estas pessoas e estes votos são inventados</p>
        <div class="dentro-caixa">
          <div class="topo"><span /><button type="button" class="botao" onClick={() => caixa.close()}>Fechar</button></div>
          <Switch>
            <Match when={passo() === "votar"}><Votacao propostas={fila()} votar={(id, s) => void votar(id, s)} fim={() => ir("maioria")} /></Match>
            <Match when={passo() === "pedido"}><Votacao doGrupo propostas={fila()} votar={(id, s) => void votar(id, s, true)} fim={() => ir("obrigado")} /></Match>
            <Match when={passo() === "obrigado"}><div class="votacao"><h2 tabindex="-1">Seu voto está contado. E a sua conta, passaria?</h2><p>Feche a conta do seu jeito e peça votos também.</p><div class="acoes"><a class="botao cheio grande" href={comExemplo("/jogo/")}>Fazer a minha conta</a></div></div></Match>
            <Match when={passo() === "maioria"}><Maioria /></Match>
          </Switch>
        </div>
      </dialog></Portal>
    </Show>
  );
}
