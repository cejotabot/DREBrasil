import { createSignal, onCleanup, onMount, Show } from "solid-js";
import Conta from "./Conta";
import { cartazMaioria, conviteVoto, frase, resumir } from "@/lib/cartaz";
import { reais, TEXTO } from "@/lib/contas";
import { faltaDe, pcTexto } from "@/lib/desafio";
import { mudaConstituicao, PARA_ABRIR, passou, porCem, votos, VOTOS_RESULTADO, type Contagem } from "@/lib/maioria";
import { comExemplo, geral, linkVoto, minha, type Geral, type Minha } from "@/lib/social";

const maior = (c: Contagem, n: number) => (c.cortou >= c.aumentou ? `${porCem(c.cortou, n)} de 100 cortaram` : `${porCem(c.aumentou, n)} de 100 aumentaram`);

/** A conta da maioria e a situação da minha proposta. `pagina`: usada em /todos/, com título principal. */
export default function Maioria(p: { pagina?: boolean }) {
  const [g, setG] = createSignal<Geral>(), [eu, setEu] = createSignal<Minha>(), [sel, setSel] = createSignal("juros"), [img, setImg] = createSignal<string>();
  let vivo = true;
  onMount(async () => {
    const [a, b] = await Promise.all([geral(), minha()]); if (!vivo) return; setG(a); setEu(b);
    if (a.total < PARA_ABRIR) return;
    try { const f = await cartazMaioria(a); if (vivo) setImg(URL.createObjectURL(f)); } catch { /* sem imagem neste aparelho */ }
  });
  onCleanup(() => { vivo = false; const i = img(); if (i) URL.revokeObjectURL(i); });
  const Titulo = (t: { children: string }) => (p.pagina ? <h1>{t.children}</h1> : <h2 tabindex="-1">{t.children}</h2>);
  return (
    <div class="maioria">
      <Show when={g()} fallback={<p>Contando as propostas…</p>}>{(r) => {
        const falta = () => faltaDe(r().conta), c = () => r().contagem[sel()]!, abriu = () => r().total >= PARA_ABRIR;
        return (
          <>
            <Show when={abriu()} fallback={<>
              <Titulo>{`Faltam ${PARA_ABRIR - r().total} pessoas para abrir a conta da maioria`}</Titulo>
              <div class="abrir" role="img" aria-label={`${r().total} de ${PARA_ABRIR} propostas`}><i style={{ width: `${r().total}%` }} /></div>
              <p>Já são {r().total} propostas. Com {PARA_ABRIR}, dá para ver o que a maioria cortaria. Chame alguém.</p>
            </>}>
              <Titulo>{falta() > 0 ? `Cada um fechou a sua. Juntos, ainda faltam ${reais(falta())}.` : "A conta da maioria fechou."}</Titulo>
              <p>{falta() > 0 ? "Aqui só vale o corte que pelo menos metade das pessoas fez. Todo mundo achou um jeito, só que cada um achou o seu." : `Mesmo valendo só o que pelo menos metade das pessoas fez, sobram ${reais(falta())}.`}</p>
              <Conta alta conta={r().conta} lado={(id) => maior(r().contagem[id]!, r().total)} escolhida={sel()} escolher={setSel} />
              <div class="detalhe" aria-live="polite">
                <p><b>{TEXTO[sel()]!.nome}: {porCem(c().cortou, r().total)} de cada 100 cortaram</b>, {porCem(c().aumentou, r().total)} aumentaram e {porCem(c().igual, r().total)} não mexeram. {r().conta[sel()] === 100 ? "Nenhum lado juntou metade, então fica igual." : `Vale para a maioria: ${pcTexto(r().conta[sel()]!)}.`}</p>
                <Show when={eu()}>{(m) => { const v = () => m().conta[sel()]!, n = () => (v() < 100 ? c().cortou : v() > 100 ? c().aumentou : c().igual); return <p>Você {v() < 100 ? "cortou" : v() > 100 ? "aumentou" : "não mexeu"}, como {porCem(n(), r().total)} de cada 100.</p>; }}</Show>
              </div>
              <p><b>O que entra: {porCem(r().contagem.receita!.aumentou, r().total)} de cada 100 aumentaram.</b> {r().conta.receita === 100 ? "Não juntou metade." : `Vale para a maioria: ${pcTexto(r().conta.receita!)}.`}</p>
            </Show>
            <Show when={eu()}>{(m) => <MinhaProposta m={m()} />}</Show>
            <Show when={abriu() && r().destaque}>{(d) => (
              <section class="bloco"><h3>A proposta mais aprovada</h3><p class="frase">{porCem(d().urna.sim, votos(d().urna))}% de {votos(d().urna)} votos</p><p>{frase(resumir(d().conta, faltaDe(d().conta)), true)} {passou(d().urna, d().conta) ? "Passaria." : "Mesmo assim, não passaria: mexe na Constituição e precisa de 60%."}</p><Conta conta={d().conta} /></section>
            )}</Show>
            <div class="acoes">
              <Show when={p.pagina}><a class="botao cheio" href={comExemplo("/jogo/")}>{eu() ? "Fazer outra conta" : "Fazer a minha conta"}</a></Show>
              <Show when={!p.pagina}><a class="botao" href={comExemplo("/todos/")}>Abrir a página da maioria</a></Show>
              <Show when={img()}>{(i) => <a class="botao" href={i()} download="conta-da-maioria.png">Baixar imagem</a>}</Show>
            </div>
            <p class="miudo">{r().total} propostas, sem nome. É quem jogou aqui, não é pesquisa.</p>
          </>
        );
      }}</Show>
    </div>
  );
}

function MinhaProposta(p: { m: Minha }) {
  const n = () => votos(p.m.geral), saiu = () => n() >= VOTOS_RESULTADO, sim = () => porCem(p.m.geral.sim, n()), pec = () => mudaConstituicao(p.m.conta), ng = () => votos(p.m.grupo);
  return (
    <section class="bloco">
      <h3>A sua proposta</h3>
      <Show when={saiu()} fallback={<p class="frase">{VOTOS_RESULTADO - n() === 1 ? "Falta 1 voto" : `Faltam ${VOTOS_RESULTADO - n()} votos`} para sair o resultado.</p>}>
        <p class="frase">{passou(p.m.geral, p.m.conta) ? "Passou" : "Não passou"}: {sim()}% aprovaram, com {n()} votos.</p>
        <p>{pec() ? "Ela corta algo que a Constituição protege. No Congresso, mudar a Constituição exige 3 de cada 5 votos, então aqui precisa de 60%." : "Precisava de mais da metade."}</p>
      </Show>
      <Show when={ng() >= 3 && saiu()}><p>No seu grupo, {porCem(p.m.grupo.sim, ng())}%. Entre desconhecidos, {sim()}%. Só os desconhecidos decidem.</p></Show>
      <div class="acoes"><a class="botao cheio" target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(conviteVoto(p.m.conta, linkVoto(location.origin, p.m.conta)))}`}>Pedir voto no grupo</a></div>
    </section>
  );
}
