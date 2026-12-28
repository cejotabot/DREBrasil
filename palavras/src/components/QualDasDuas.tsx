import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from "solid-js";
import { CIDADES, ehDia, FONTE, hoje, INFO, novaSemente, reaisInteiros } from "@/lib/cidades";
import { LETRAS } from "@/lib/contas";
import { limparNome } from "@/lib/desafio";
import { cartazDuas, chance, emPessoas, licao, linkDuas, mensagemDuas, moradores, PERGUNTAS } from "@/lib/duas";
import { semente, type Cidade } from "@/lib/regras-cidade";
import { acertos, custo, lerRespostas, pares, verbaDe, type Par } from "@/lib/regras-duas";

const guarda = (k: string, v?: string) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* sem armazenamento */ } return null; };

export default function QualDasDuas() {
  // A primeira pergunta já é a tela inicial: não há regra para ler antes.
  const [s, setS] = createSignal(""), [r, setR] = createSignal<number[]>([]), [i, setI] = createSignal(0), [fim, setFim] = createSignal(false);
  const [rival, setRival] = createSignal<{ r: number[]; nome: string; s: string }>(), [nome, setNome] = createSignal(""), [origem, setOrigem] = createSignal(""), [aviso, setAviso] = createSignal(""), [img, setImg] = createSignal<{ url: string; f: File }>();
  let raiz!: HTMLDivElement, seguir: HTMLButtonElement | undefined;
  const ps = createMemo(() => (s() ? pares(CIDADES, s()) : [])), par = () => ps()[i()]!, verba = createMemo(() => (s() ? verbaDe(ps()) : 0)), resta = () => verba() - custo(ps(), r());
  const escolhida = () => r()[i()], n = () => acertos(ps(), r()), outro = () => (rival()?.s === s() ? rival() : undefined);
  const link = () => linkDuas(origem(), s(), r(), limparNome(nome())), texto = () => mensagemDuas(ps(), r(), s(), link());

  onMount(() => {
    const q = new URLSearchParams(location.search), sem = semente(q.get("s")), [a, ...m] = (q.get("a") ?? "").split("~"), dele = lerRespostas(a);
    // Links do jogo antigo, que virou o modo difícil.
    if (q.has("j")) return location.replace(`/cidade/dificil/${location.search}`);
    setOrigem(location.origin); setNome(guarda("nome-cidade") ?? "");
    if (sem && dele) setRival({ r: dele, nome: limparNome(m.join("")) || "Alguém", s: sem });
    comecar(sem && dele ? sem : hoje());
  });
  createEffect(on([i, fim, s], () => queueMicrotask(() => { scrollTo(0, 0); raiz.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true }); }), { defer: true }));
  createEffect(on(fim, async (f) => {
    const velha = img(); if (velha) { URL.revokeObjectURL(velha.url); setImg(); } setAviso(""); if (!f) return;
    const de = s(); try { const b = await cartazDuas(ps(), r()); if (fim() && s() === de) setImg({ url: URL.createObjectURL(b), f: new File([b], "qual-das-duas.png", { type: "image/png" }) }); } catch { /* sem imagem neste aparelho */ }
  }, { defer: true }));
  onCleanup(() => { const v = img(); if (v) URL.revokeObjectURL(v.url); });

  const comecar = (sem: string) => {
    // O desafio do dia vale uma vez: quem já jogou volta para o resultado.
    const feito = ehDia(sem) ? lerRespostas(guarda(`duas-${sem}`) ?? undefined) : undefined;
    setFim(false); setS(sem); setR(feito ?? []); setI(0); setFim(!!feito);
  };
  const escolher = (x: number) => {
    if (escolhida() !== undefined) return;
    setR([...r(), x]); if (r().length === 5 && ehDia(s())) guarda(`duas-${s()}`, r().join(""));
    queueMicrotask(() => { seguir?.focus({ preventScroll: true }); raiz.querySelector(".revela")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
  };
  const copiar = async () => { try { await navigator.clipboard.writeText(texto()); setAviso("Convite copiado."); } catch { setAviso("Não deu para copiar neste aparelho."); } };
  const podeMandar = () => { const v = img(); return !!v && !!navigator.canShare?.({ files: [v.f] }); };
  const mandar = async () => { try { await navigator.share({ files: [img()!.f], text: texto() }); } catch { /* a pessoa desistiu */ } };
  const baratas = () => ps().filter((p) => p.op[p.certa]!.r[p.a]! < p.op[1 - p.certa]!.r[p.a]!).length;

  return (
    <div ref={raiz} class="cidade duas" classList={{ campea: fim() && n() === 5 }}>
      <Show when={s()} fallback={<h1>Qual das duas?</h1>}>
        <Show when={!fim()} fallback={<Resultado />}>
          <Show when={outro() && i() === 0}><p class="dica"><b>{outro()!.nome} acertou {acertos(ps(), outro()!.r)} de 5.</b> São as mesmas perguntas para você.</p></Show>
          <div class="passo-topo"><Quadrados /><p>{resta() >= 0 ? <>Seu dinheiro: <b>{reaisInteiros(resta())}</b></> : <>Passou <b>{reaisInteiros(-resta())}</b> do seu dinheiro</>}</p></div>
          <h1 tabindex="-1">{PERGUNTAS[i()]!.pergunta}</h1>
          <p>{escolhida() === undefined ? (i() === 0 ? "Toque na cidade que você levaria para montar a sua. O preço você já sabe; o resultado, só depois." : "Toque em uma das duas.") : <b>{escolhida() === par().certa ? "Acertou!" : `Não foi dessa vez. Era ${par().op[par().certa]!.n}.`}</b>}</p>
          <div class="par">
            <For each={par().op}>{(c, x) => <Carta p={par()} c={c} x={x()} />}</For>
          </div>
          <Show when={escolhida() !== undefined}>
            <div class="revela" role="status">
              <p class="licao">{licao(par())}</p>
              <Show when={emPessoas(par())}>{(t) => <p><b>{t()}</b></p>}</Show>
              <p>{PERGUNTAS[i()]!.ensina}</p>
            </div>
            <button ref={seguir} type="button" class="botao cheio grande" onClick={() => (i() < 4 ? setI(i() + 1) : setFim(true))}>{i() < 4 ? `Próxima: ${INFO[i() + 1]!.nome.toLowerCase()}` : "Ver o resultado"}</button>
          </Show>
          <Show when={i() === 0 && escolhida() === undefined}><Sobre /></Show>
        </Show>
      </Show>
    </div>
  );

  function Quadrados() {
    return <ol class="quadrados" aria-label="Suas respostas"><For each={INFO}>{(a, k) => { const v = () => r()[k()]; return <li classList={{ certo: v() !== undefined && v() === ps()[k()]!.certa, errado: v() !== undefined && v() !== ps()[k()]!.certa, agora: !fim() && k() === i() }}><span class="sr-only">{a.nome}: {v() === undefined ? "falta" : v() === ps()[k()]!.certa ? "acertou" : "errou"}</span><i aria-hidden="true">{v() === undefined ? k() + 1 : v() === ps()[k()]!.certa ? "✓" : "✕"}</i></li>; }}</For></ol>;
  }
  function Carta(q: { p: Par; c: Cidade; x: number }) {
    const l = LETRAS[INFO[q.p.a]!.palavra]!, viu = () => escolhida() !== undefined, info = PERGUNTAS[q.p.a]!;
    return (
      <button type="button" class="carta" classList={{ viu: viu(), melhor: viu() && q.x === q.p.certa, minha: escolhida() === q.x }} disabled={viu()} onClick={() => escolher(q.x)}>
        <span class="lote" aria-hidden="true"><Show when={viu()} fallback={<b>?</b>}><svg style={{ height: `${Math.max(3, q.c.g[q.p.a]!)}%` }} viewBox={`0 0 ${l.h} ${l.w}`} preserveAspectRatio="none"><path transform={`translate(0 ${l.w}) rotate(-90)`} d={l.d} /></svg></Show></span>
        <span class="nome-cidade">{q.c.n} <small>{q.c.uf}</small></span>
        <Show when={viu()} fallback={<small>{moradores(q.c.p)}</small>}><span class="resultado"><b>{info.valor(q.c.m[q.p.a]!)}</b><small>{info.medida}</small></span></Show>
        <span class="custa"><small>{info.gasto}</small><b>{reaisInteiros(q.c.r[q.p.a]!)}</b><small>por morador</small></span>
        <Show when={escolhida() === q.x}><span class="selo">Sua escolha</span></Show>
      </button>
    );
  }
  function Resultado() {
    const estouro = () => Math.max(0, -resta());
    return (
      <>
        <h1 tabindex="-1">Você acertou {n()} de 5</h1>
        <Quadrados />
        <p>{estouro() ? `Sua cidade passou ${reaisInteiros(estouro())} do dinheiro por morador.` : "E a sua cidade coube no dinheiro."}{n() === 5 ? " Resultado perfeito!" : ""}</p>
        <Show when={outro()}>{(o) => { const x = () => n() - acertos(ps(), o().r); return <p class="dica"><b>{x() > 0 ? `Você ganhou de ${o().nome}` : x() < 0 ? `${o().nome} ganhou de você` : `Empate com ${o().nome}`}:</b> {n()} a {acertos(ps(), o().r)}.</p>; }}</Show>
        <section class="contra"><h2>O que deu para aprender</h2>
          <p class="licao">{baratas() ? `Em ${baratas()} das 5 perguntas, a cidade que gasta menos foi melhor.` : "Desta vez, quem gasta mais foi melhor nas 5 perguntas."}</p>
          <p>Juntando todas as {CIDADES.length} cidades do jogo, quem gasta mais em educação vai melhor em {chance(0)} de cada 100 comparações. Em saúde, {chance(1)}. Se o gasto não fizesse diferença, seriam 50.</p>
          <p>Isso não quer dizer que dinheiro não importa. Renda, história e tamanho da cidade pesam muito, e <b>como</b> se gasta também.</p>
        </section>
        <section class="contra"><h2>Sua cidade ficou assim</h2>
          <ul class="origens"><For each={ps()}>{(p, k) => { const c = p.op[r()[k()]!]!, ok = r()[k()] === p.certa; return <li><span>{ok ? "✓" : "✕"} {INFO[p.a]!.nome}</span><a href={FONTE + c.u}>{c.n} ({c.uf})</a><span>{PERGUNTAS[p.a]!.valor(c.m[p.a]!)}{p.a ? ` ${PERGUNTAS[p.a]!.medida}` : ""}.{ok ? "" : ` Em ${p.op[p.certa]!.n}: ${PERGUNTAS[p.a]!.valor(p.op[p.certa]!.m[p.a]!).toLowerCase().replace("ideb", "Ideb").replace("r$", "R$")}.`}</span></li>; }}</For></ul>
        </section>
        <section class="contra"><h2>Será que seus amigos acertam?</h2>
          <label class="nome"><span>Seu nome, se quiser</span><input type="text" maxlength="14" autocomplete="given-name" placeholder="Opcional" value={nome()} onInput={(e) => { setNome(e.currentTarget.value); guarda("nome-cidade", limparNome(e.currentTarget.value)); }} /></label>
          <div class="acoes">
            <a class="botao cheio" target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(texto())}`}>Desafiar no WhatsApp</a>
            <Show when={podeMandar()}><button type="button" class="botao" onClick={mandar}>Mandar com a imagem</button></Show>
            <button type="button" class="botao" onClick={copiar}>Copiar convite</button>
            <Show when={img()}>{(v) => <a class="botao" href={v().url} download="qual-das-duas.png">Baixar imagem</a>}</Show>
          </div>
          <p class="miudo" role="status">{aviso() || "O convite não conta as respostas."}</p>
        </section>
        <div class="acoes"><button type="button" class="botao cheio" onClick={() => comecar(novaSemente())}>Outras 5 perguntas</button><a class="botao" href="/cidade/dificil/">Modo difícil</a></div>
        <Sobre />
      </>
    );
  }
}

function Sobre() {
  return (
    <details class="regras">
      <summary>De onde vêm os números</summary>
      <ul>
        <li><b>Educação:</b> Ideb de 2025 da rede municipal, do 1º ao 5º ano.</li>
        <li><b>Saúde:</b> mortes antes de 1 ano de idade, em 2024 e 2025.</li>
        <li><b>Segurança:</b> homicídios em 2024, pelos registros de saúde. Em algumas cidades eles contam a menos.</li>
        <li><b>Água e esgoto:</b> média entre moradores com rede de água e com rede de esgoto, em 2022.</li>
        <li><b>Contas:</b> quanto sobrou de cada R$ 100 que entraram, de 2023 a 2025.</li>
      </ul>
      <p>O preço é o que a prefeitura gastou na área em 2025, dividido por todos os moradores, e não por aluno ou paciente. O dinheiro de cada partida dá certinho para as respostas certas.</p>
      <p>São {CIDADES.length} cidades com mais de 100 mil moradores, com números oficiais do Inep, do Ministério da Saúde, do IBGE e do Tesouro, reunidos pelo projeto <a href={FONTE}>Orçamento Brasileiro</a>. Este jogo não é feito por eles.</p>
    </details>
  );
}
