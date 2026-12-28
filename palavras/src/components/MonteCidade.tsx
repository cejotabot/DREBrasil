import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from "solid-js";
import Skyline from "./Skyline";
import { cartazCidade, CIDADES, ehDia, FONTE, hoje, INFO, linkCidade, lugar, mensagemCidade, novaSemente, feito, reaisInteiros } from "@/lib/cidades";
import { limparNome } from "@/lib/desafio";
import { adversarios, AREAS, embaralhar, escrever, gasto, lerMontada, MAXIMO, notas, pontos, pontosDe, RIVAIS, semente, TROCAS, VERBA, vitorias, type Cidade, type Montada } from "@/lib/regras-cidade";

const VAZIA: Montada = AREAS.map(() => null), TODAS = AREAS.map((_, i) => i);
const guarda = (k: string, v?: string) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* sem armazenamento */ } return null; };

export default function MonteCidade() {
  const [etapa, setEtapa] = createSignal<"abre" | "monta" | "fim">("abre"), [s, setS] = createSignal("");
  const [m, setM] = createSignal<Montada>(VAZIA), [vagas, setVagas] = createSignal(TODAS), [vez, setVez] = createSignal(0), [trocas, setTrocas] = createSignal(TROCAS), [ultima, setUltima] = createSignal("");
  const [rival, setRival] = createSignal<{ m: Montada; nome: string; s: string }>(), [nome, setNome] = createSignal(""), [img, setImg] = createSignal<{ url: string; f: File }>(), [aviso, setAviso] = createSignal(""), [origem, setOrigem] = createSignal("");
  let raiz!: HTMLDivElement;
  const fila = createMemo(() => embaralhar(CIDADES, s())), adv = createMemo(() => adversarios(CIDADES, s()));
  const cidade = () => fila()[vez() % fila().length]!, resta = () => VERBA - gasto(m()), cabe = (a: number) => cidade().r[a]! <= resta();
  const nadaCabe = () => !vagas().some(cabe), foi = createMemo(() => vitorias(m(), adv())), total = () => pontos(m()), outro = () => (rival()?.s === s() ? rival() : undefined);
  const link = () => linkCidade(origem(), s(), m(), limparNome(nome())), texto = () => mensagemCidade(m(), adv(), s(), link());

  onMount(() => {
    setOrigem(location.origin); setNome(guarda("nome-cidade") ?? "");
    const q = new URLSearchParams(location.search), sem = semente(q.get("s")), [j, ...n] = (q.get("j") ?? "").split("~"), r = lerMontada(j!, CIDADES);
    if (sem && r) setRival({ m: r, nome: limparNome(n.join("")) || "Alguém", s: sem });
  });
  // Cada etapa nova começa do alto, com o foco no título.
  createEffect(on([etapa, vez], () => { queueMicrotask(() => { scrollTo(0, 0); raiz.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }); }); }, { defer: true }));
  createEffect(on(etapa, async (e) => {
    const velha = img(); if (velha) { URL.revokeObjectURL(velha.url); setImg(); } setAviso("");
    if (e !== "fim") return;
    const da = escrever(m());
    try { const b = await cartazCidade(m(), adv()); if (etapa() === "fim" && da === escrever(m())) setImg({ url: URL.createObjectURL(b), f: new File([b], "minha-cidade.png", { type: "image/png" }) }); } catch { /* sem imagem neste aparelho */ }
  }, { defer: true }));
  onCleanup(() => { const i = img(); if (i) URL.revokeObjectURL(i.url); });

  const comecar = (sem: string) => {
    setS(sem); setM(VAZIA); setVagas(TODAS); setVez(0); setTrocas(TROCAS); setUltima("");
    // O desafio do dia vale uma vez: quem já jogou volta para o resultado.
    const feito = ehDia(sem) ? guarda(`cidade-${sem}`) : null, r = feito ? lerMontada(feito, CIDADES) : undefined;
    if (r) { setM(r); setVagas([]); setEtapa("fim"); } else setEtapa("monta");
  };
  const ocupa = (a: number, leva: boolean) => {
    const c = cidade(); if (leva) setM(m().map((x, i) => (i === a ? c : x)));
    setUltima(leva ? `${INFO[a]!.nome} de ${c.n}: mais ${pts(c.g[a]!)}, menos ${reaisInteiros(c.r[a]!)}.` : `${INFO[a]!.nome}: ficou sem, 0 ponto.`);
    const v = vagas().filter((x) => x !== a); setVagas(v);
    if (v.length) return void setVez(vez() + 1);
    if (ehDia(s())) guarda(`cidade-${s()}`, escrever(m()));
    setEtapa("fim");
  };
  /** Uma dica sobre a partida que acabou: a área que mais tirou pontos. */
  const conselho = () => {
    if (foi() >= RIVAIS) return "Mandou bem. Agora veja se alguém faz melhor com os mesmos sorteios.";
    const v = notas(m()), a = v.indexOf(Math.min(...v)), nome = INFO[a]!.nome.toLowerCase(), sobra = VERBA - gasto(m()), falta = pontosDe(adv()[foi()]!) - total();
    const porque = !m()[a] ? `${INFO[a]!.nome} ficou sem nada, porque o dinheiro acabou. Na próxima, guarde uns R$ 1.000 para as áreas caras: educação e saúde.`
      : sobra > 500 ? `Sobraram ${reaisInteiros(sobra)} sem usar, e ${nome} fez só ${pts(v[a]!)}. Dava para pagar por uma melhor.`
      : `Seu ponto fraco foi ${nome}, com ${pts(v[a]!)}. Guarde uma troca para o fim: a última área fica com o que sair.`;
    return `Faltaram ${falta} para passar ${adv()[foi()]!.n}. ${porque}`;
  };
  const trocar = () => { setTrocas(trocas() - 1); setUltima(""); setVez(vez() + 1); };
  const copiar = async () => { try { await navigator.clipboard.writeText(texto()); setAviso("Convite copiado."); } catch { setAviso("Não deu para copiar neste aparelho."); } };
  const podeMandar = () => { const i = img(); return !!i && !!navigator.canShare?.({ files: [i.f] }); };
  const mandar = async () => { try { await navigator.share({ files: [img()!.f], text: texto() }); } catch { /* a pessoa desistiu */ } };

  return (
    <div ref={raiz} class="cidade" classList={{ campea: etapa() === "fim" && foi() >= RIVAIS }}>
      <Show when={etapa() === "abre"}>
        <Show when={rival()} fallback={<h1 tabindex="-1">Monte uma cidade que faça mais pontos que 5 cidades reais</h1>}>{(r) => <h1 tabindex="-1">A cidade de {r().nome} fez {pontos(r().m)} pontos. A sua faz mais?</h1>}</Show>
        <ol class="passos">
          <li><b>Sai uma cidade.</b> Você pega só uma área dela, como a escola ou a saúde.</li>
          <li><b>A área vale pontos e custa dinheiro.</b> Você tem {reaisInteiros(VERBA)} para as 5 áreas.</li>
          <li><b>No fim, somam-se os pontos.</b> Você ganha de cada rival que tiver menos.</li>
        </ol>
        <p class="dica"><b>Dica:</b> procure muitos pontos por pouco dinheiro. Se gastar demais no começo, vai faltar para o resto.</p>
        <div class="acoes">
          <Show when={rival()} fallback={<><button type="button" class="botao cheio grande" onClick={() => comecar(hoje())}>Jogar o desafio de hoje</button><button type="button" class="botao grande" onClick={() => comecar(novaSemente())}>Partida livre</button></>}>
            {(r) => <button type="button" class="botao cheio grande" onClick={() => comecar(r().s)}>Jogar com os mesmos sorteios</button>}
          </Show>
        </div>
        <p class="miudo">São {CIDADES.length} cidades com mais de 100 mil moradores e números oficiais.</p>
        <Regras />
      </Show>

      <Show when={etapa() === "monta"}>
        <div class="verba"><p>Restam <b>{reaisInteiros(resta())}</b> para {vagas().length === 1 ? "1 área" : `${vagas().length} áreas`}</p><div><i style={{ width: `${(resta() / VERBA) * 100}%` }} /></div></div>
        <Regua eu={total()} adv={adv()} />
        <p class="ultima" role="status">{ultima()}</p>
        <h1 tabindex="-1" class="sorteada">{cidade().n} <span>{cidade().uf}</span></h1>
        <p>{nadaCabe() ? "O dinheiro não dá para nada daqui. Escolha a área que vai ficar sem." : `Escolha uma área de ${cidade().n}:`}</p>
        <div class="ofertas">
          <For each={INFO}>{(i, a) => (
            <Show when={vagas().includes(a())}>
              <button type="button" class="oferta" disabled={!nadaCabe() && !cabe(a())} onClick={() => ocupa(a(), cabe(a()))}>
                <span class="nota"><i style={{ height: `${cidade().g[a()]}%` }} /><b>{cidade().g[a()]}</b><small>{cidade().g[a()] === 1 ? "ponto" : "pontos"}</small></span>
                <span><b>{i.nome}</b><small>{i.medida(cidade().m[a()]!)}</small></span>
                <span class="preco">{nadaCabe() ? "Ficar sem" : reaisInteiros(cidade().r[a()]!)}<Show when={!cabe(a()) && !nadaCabe()}><small>não cabe</small></Show></span>
              </button>
            </Show>
          )}</For>
        </div>
        <button type="button" class="botao" disabled={!trocas()} onClick={trocar}>{trocas() ? `Sortear outra cidade (${trocas()})` : "Acabaram as trocas"}</button>
        <Skyline m={m()} vagas={vagas()} />
      </Show>

      <Show when={etapa() === "fim"}>
        <h1 tabindex="-1">{foi() >= RIVAIS ? "Campeã! " : ""}Sua cidade fez {total()} pontos e {feito(foi())}</h1>
        <Tabela eu={total()} adv={adv()} />
        <Skyline m={m()} />
        <p class="dica">{conselho()}</p>
        <Show when={outro()}>{(r) => { const x = () => total() - pontos(r().m); return (
          <section class="contra">
            <h2>{x() > 0 ? `Você ganhou de ${r().nome}` : x() < 0 ? `${r().nome} ganhou de você` : `Empate com ${r().nome}`}</h2>
            <p>{total()} a {pontos(r().m)}, com os mesmos sorteios.</p>
            <table class="placar-duelo"><thead><tr><th scope="col">Área</th><th scope="col">Você</th><th scope="col">{r().nome}</th></tr></thead><tbody><For each={INFO}>{(i, a) => { const eu = () => notas(m())[a()]!, el = () => notas(r().m)[a()]!; return <tr><th scope="row">{i.nome}</th><td classList={{ ganha: eu() > el() }}>{eu()}<small>{m()[a()]?.n ?? "ficou sem"}</small></td><td classList={{ ganha: el() > eu() }}>{el()}<small>{r().m[a()]?.n ?? "ficou sem"}</small></td></tr>; }}</For></tbody></table>
          </section>); }}</Show>
        <section class="contra">
          <h2>Desafie alguém com os mesmos sorteios</h2>
          <label class="nome"><span>Seu nome, se quiser</span><input type="text" maxlength="14" autocomplete="given-name" placeholder="Opcional" value={nome()} onInput={(e) => { setNome(e.currentTarget.value); guarda("nome-cidade", limparNome(e.currentTarget.value)); }} /></label>
          <div class="acoes">
            <a class="botao cheio" target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(texto())}`}>Desafiar no WhatsApp</a>
            <Show when={podeMandar()}><button type="button" class="botao" onClick={mandar}>Mandar com a imagem</button></Show>
            <button type="button" class="botao" onClick={copiar}>Copiar convite</button>
            <Show when={img()}>{(i) => <a class="botao" href={i().url} download="minha-cidade.png">Baixar imagem</a>}</Show>
          </div>
          <p class="miudo" role="status">{aviso() || "O nome e as escolhas vão no link. Nada fica guardado em servidor."}</p>
        </section>
        <section class="contra">
          <h2>Conheça as cidades de verdade</h2>
          <ul class="origens"><For each={INFO}>{(i, a) => <Show when={m()[a()]}>{(c) => <li><a href={FONTE + c().u}>{lugar(c())}</a><span>{i.nome}: {i.medida(c().m[a()]!)}. Custa {reaisInteiros(c().r[a()]!)} por morador.</span></li>}</Show>}</For></ul>
        </section>
        <div class="acoes"><button type="button" class="botao cheio" onClick={() => comecar(novaSemente())}>Jogar outra</button><a class="botao" href="/cidade/">Qual das duas?</a></div>
        <Regras />
      </Show>
    </div>
  );
}
const pts = (n: number) => `${n} ${n === 1 ? "ponto" : "pontos"}`;
/** Quantos pontos eu tenho e quanto falta para passar a próxima rival. */
function Regua(p: { eu: number; adv: Cidade[] }) {
  const prox = () => p.adv.find((o) => pontosDe(o) > p.eu), ganhas = () => p.adv.filter((o) => pontosDe(o) <= p.eu).length;
  return (
    <div class="regua-pontos">
      <p><b>{p.eu} pontos</b> <Show when={prox()} fallback="Você já passou todas as rivais!">{(o) => <>Mais {pontosDe(o()) - p.eu} para passar {o().n}</>}</Show></p>
      <div role="img" aria-label={`Você já passou ${ganhas()} de ${RIVAIS} rivais`}><i style={{ width: `${(p.eu / MAXIMO) * 100}%` }} /><For each={p.adv}>{(o, i) => <span classList={{ passei: pontosDe(o) <= p.eu }} style={{ left: `${(pontosDe(o) / MAXIMO) * 100}%` }}>{i() + 1}</span>}</For></div>
    </div>
  );
}
/** A classificação, com a minha cidade no lugar dela. */
function Tabela(p: { eu: number; adv: Cidade[] }) {
  const l = () => [...p.adv.map((o) => ({ n: `${o.n} (${o.uf})`, v: pontosDe(o), eu: false })), { n: "Sua cidade", v: p.eu, eu: true }].sort((a, b) => b.v - a.v || (a.eu ? -1 : 1));
  return <ol class="tabela"><For each={l()}>{(x) => <li classList={{ eu: x.eu }}><span>{x.n}</span><b>{x.v}</b><i style={{ width: `${(x.v / MAXIMO) * 100}%` }} /></li>}</For></ol>;
}

function Regras() {
  return (
    <details class="regras">
      <summary>De onde vêm os pontos e os preços</summary>
      <p><b>Os pontos são uma posição.</b> 80 pontos querem dizer que a cidade está melhor que 80 de cada 100 cidades do jogo naquela área.</p>
      <ul>
        <li><b>Educação:</b> Ideb de 2025 da rede municipal, anos iniciais. Preço: gasto em educação.</li>
        <li><b>Saúde:</b> mortes de bebês com menos de 1 ano, em 2024 e 2025. Preço: gasto em saúde.</li>
        <li><b>Segurança:</b> homicídios em 2024, pelos registros de saúde, que em algumas cidades contam a menos. Preço: gasto da prefeitura. A polícia é do estado, por isso custa pouco ou nada.</li>
        <li><b>Água e esgoto:</b> média entre moradores com rede de água e com rede de esgoto, em 2022. O preço pode ser zero, porque muitas vezes quem paga é a conta de água.</li>
        <li><b>Contas em dia:</b> quanto sobrou de cada R$ 100 que entraram, de 2023 a 2025. Preço: gasto com a administração.</li>
      </ul>
      <p>Preços de 2025, por morador. É um jogo: gastar mais não garante serviço melhor, e o resultado de uma cidade não depende só da prefeitura.</p>
      <p>Números oficiais do Inep, do Ministério da Saúde, do IBGE e do Tesouro, reunidos pelo projeto <a href={FONTE}>Orçamento Brasileiro</a>. Este jogo não é feito por eles.</p>
    </details>
  );
}
