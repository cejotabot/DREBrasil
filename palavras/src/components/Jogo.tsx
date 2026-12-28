import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from "solid-js";
import Palavra from "./Palavra";
import Comparar from "./Comparar";
import Social from "./Social";
import { comExemplo, ligado, minha } from "@/lib/social";
import { cartaz, cartazGrupo, frase, mensagem, resumir, sinal, type Mudanca } from "@/lib/cartaz";
import { AJUSTES, GASTOS, reais, RECEITA, TEXTO, TOTAL } from "@/lib/contas";
import { FAIXA, faltaDe, fazerLink, IDS, inicio, jeito, juntar, lerLink, limparNome, VALOR, type Pessoa } from "@/lib/desafio";

export default function Jogo() {
  const [pct, setPct] = createSignal<Record<string, number>>(inicio()), [sel, setSel] = createSignal("inss"), [mexeu, setMexeu] = createSignal(false);
  const [img, setImg] = createSignal<{ url: string; arq: File }>(), [aviso, setAviso] = createSignal("");
  const gasto = createMemo(() => GASTOS.reduce((a, g) => a + (g.v * pct()[g.id]!) / 100, 0));
  const receita = () => (RECEITA.v * pct().receita!) / 100;
  const falta = () => gasto() - receita() - AJUSTES;
  /** Quem mandou o desafio e quem jogou antes, do mais novo ao mais antigo. */
  const [grupo, setGrupo] = createSignal<Pessoa[]>([]), [nome, setNome] = createSignal(""), [podeImagem, setPodeImagem] = createSignal(false), [origem, setOrigem] = createSignal(""), [votada, setVotada] = createSignal(false);
  onMount(() => {
    setOrigem(location.origin);
    if (ligado()) void minha().then((m) => setVotada(!!m));
    try { setNome(limparNome(localStorage.getItem("nome") ?? "")); } catch { /* sem armazenamento */ }
    setPodeImagem(!!navigator.canShare?.({ files: [new File([""], "a.png", { type: "image/png" })] }));
    const l = lerLink(location.search);
    if (l.length) { setGrupo(l); convite.showModal(); }
  });
  const eu = (): Pessoa => ({ nome: nome() || "Alguém", conta: pct() });
  /** Se eu já estava no link, a conta nova troca a antiga. */
  const outros = createMemo(() => grupo().filter((p) => !nome() || p.nome.toLowerCase() !== nome().toLowerCase()));
  const quem = () => (outros().length === 1 ? outros()[0]!.nome : "o grupo");
  const link = () => fazerLink(origem(), eu(), outros());
  const texto = () => mensagem(eu(), outros(), link());
  const resumo = createMemo(() => resumir(pct(), Math.round(falta())));
  let campo!: HTMLDivElement, fim!: HTMLDialogElement, convite!: HTMLDialogElement;
  /** Só aumenta a escala quando algo passa do tamanho inicial. */
  const escala = () => Math.max(TOTAL, gasto(), receita());
  const parte = (v: number) => `${(v / escala()) * 100}%`;
  const mudar = (id: string, v: number) => {
    const [a, b] = FAIXA(id);
    setMexeu(true); setPct({ ...pct(), [id]: Math.round(Math.min(b, Math.max(a, v))) });
  };

  const [passos, setPassos] = createSignal<Record<string, number>[]>([]);
  /** Guarda a conta antes de cada gesto, para o Desfazer. */
  const guardar = () => { if (passos().at(-1) !== pct()) setPassos([...passos().slice(-40), pct()]); };
  const desfazer = () => { const p = [...passos()]; let v = p.pop(); while (v && v === pct()) v = p.pop(); setPassos(p); if (v) setPct(v); };
  const fechada = createMemo(() => falta() <= 0);
  createEffect(on(fechada, (f) => f && navigator.vibrate?.(40), { defer: true }));
  const etiqueta = (id: string) => { const d = pct()[id]! - 100; return d ? `${d > 0 ? "+" : "−"}${Math.abs(d)}%` : ""; };

  let arrasto: { id: string; y: number; p: number; altura: number } | undefined;
  const pega = (id: string) => (e: PointerEvent) => {
    if (!e.isPrimary || e.button) return;
    setSel(id); guardar(); (e.currentTarget as Element).setPointerCapture(e.pointerId);
    arrasto = { id, y: e.clientY, p: pct()[id]!, altura: Math.max(70, (VALOR[id]! / TOTAL) * campo.clientHeight) };
  };
  const move = (e: PointerEvent) => {
    if (!arrasto) return;
    const d = e.clientY - arrasto.y;
    if (Math.abs(d) > 3 || mexeu()) mudar(arrasto.id, arrasto.p + (d / arrasto.altura) * 100);
  };
  const solta = () => (arrasto = undefined);
  const vizinho = (n: number) => setSel(IDS[(IDS.indexOf(sel()) + n + IDS.length) % IDS.length]!);
  const efeito = () => {
    const d = (VALOR[sel()]! * (pct()[sel()]! - 100)) / 100;
    if (!d) return `${reais(VALOR[sel()]!)} em 2025`;
    return `${d > 0 ? "Mais" : "Menos"} ${reais(d)}`;
  };
  const travas = () => IDS.filter((id) => (id === "receita" ? pct()[id]! > 100 : pct()[id]! < 100));

  const limpa = () => { const i = img(); if (i) URL.revokeObjectURL(i.url); setImg(); };
  onCleanup(limpa);
  let vez = 0;
  const desenhar = async () => {
    const n = ++vez; setAviso("");
    try {
      const b = await (outros().length ? cartazGrupo([{ ...eu(), nome: nome() || "Eu" }, ...outros()]) : cartaz(pct(), resumo()));
      if (n !== vez) return;
      limpa(); setImg({ url: URL.createObjectURL(b), arq: new File([b], "minha-conta-do-brasil.png", { type: "image/png" }) });
    } catch { setAviso("Não deu para criar a imagem neste aparelho."); }
  };
  const terminar = () => { limpa(); fim.showModal(); fim.scrollTop = 0; void desenhar(); };
  const batizar = (v: string) => { setNome(limparNome(v)); try { localStorage.setItem("nome", nome()); } catch { /* sem armazenamento */ } void desenhar(); };
  const comImagem = async () => {
    const i = img(); if (!i) return;
    try { await navigator.share({ files: [i.arq], text: texto() }); }
    catch (e) { if ((e as Error).name !== "AbortError") setAviso("Não deu para mandar. Baixe a imagem e copie o convite."); }
  };
  const copiar = async () => { try { await navigator.clipboard.writeText(texto()); setAviso("Convite copiado. É só colar na conversa."); } catch { setAviso("Não deu para copiar neste aparelho."); } };
  const comecar = (conta: Record<string, number>) => { setPct(conta); setPassos([]); setMexeu(false); convite.close(); };

  return (
    <div class="jogo" classList={{ fechou: falta() <= 0 }}>
      <header class="jogo-topo">
        <div class="acoes-topo"><Show when={passos().length && mexeu()}><button type="button" class="voltar" onClick={desfazer}>Desfazer</button></Show><Show when={votada() && !mexeu()}><a href={comExemplo("/todos/")} class="voltar">Meus votos</a></Show><a href="/" class="voltar">Sair</a></div>
        <h1>Tente fechar a conta</h1>
        <p class="placar" aria-live="polite">{falta() > 0 ? <>Faltam {reais(falta())}</> : <>Fechou! Sobram {reais(falta())}</>}</p>
      </header>
      <div class="campo" ref={campo}>
        <div class="entrou" style={{ height: parte(receita()) }} classList={{ marcada: sel() === "receita" }} onPointerDown={pega("receita")} onPointerMove={move} onPointerUp={solta} onPointerCancel={solta}>
          <span>Entrou {reais(receita())}</span>
        </div>
        <div class="gastos">
          <For each={GASTOS}>{(g) => (
            <div class="peca" style={{ height: parte((g.v * pct()[g.id]!) / 100) }} classList={{ marcada: sel() === g.id }} onPointerDown={pega(g.id)} onPointerMove={move} onPointerUp={solta} onPointerCancel={solta}>
              <Palavra t={g.palavra} />
              <Show when={etiqueta(g.id)}><span class="etiqueta">{etiqueta(g.id)}</span></Show>
            </div>
          )}</For>
        </div>
        <Show when={falta() / escala() > 0.13}><div class="falta" style={{ top: parte(receita()), height: parte(falta()) }}><span>Falta</span></div></Show>
        <div class="limite" style={{ top: parte(receita()) }} />
      </div>
      <div class="controle">
        <Show when={!mexeu()}><p class="dica">Arraste uma palavra para cima até tudo caber acima da linha branca. Ou puxe “Entrou” para baixo.</p></Show>
        <div class="escolha">
          <button type="button" class="seta" aria-label="Anterior" onClick={() => vizinho(-1)}>‹</button>
          <p><b>{TEXTO[sel()]!.nome}</b><span>{efeito()}</span></p>
          <button type="button" class="seta" aria-label="Próxima" onClick={() => vizinho(1)}>›</button>
        </div>
        <div class="regua">
          <input type="range" min={FAIXA(sel())[0]} max={FAIXA(sel())[1]} value={pct()[sel()]} aria-label={TEXTO[sel()]!.nome} aria-valuetext={`${pct()[sel()]}% do valor de 2025`} onPointerDown={guardar} onKeyDown={guardar} onInput={(e) => mudar(sel(), e.currentTarget.valueAsNumber)} />
          <output>{pct()[sel()]}%</output>
        </div>
        <Show when={mexeu()}><p class="trava">{TEXTO[sel()]!.trava}</p></Show>
        <button type="button" class="botao cheio" onClick={terminar}>{outros().length ? `Comparar com ${quem()}` : "Ver meu resultado"}</button>
      </div>
      <dialog ref={fim} class="dentro fim" classList={{ fechou: falta() <= 0 }} aria-label="Meu resultado">
        <div class="dentro-caixa">
          <div class="topo">
            <h2>{falta() <= 0 ? "A conta fechou" : `Ainda faltam ${reais(falta())}`}</h2>
            <button type="button" class="botao" onClick={() => fim.close()}>Voltar ao jogo</button>
          </div>
          <div class="fim-corpo">
            <Show when={img()} fallback={<div class="cartaz-vazio" />}>{(i) => <img src={i().url} width="1080" height="1350" alt={outros().length ? "Cartaz com as propostas lado a lado" : "Cartaz com as palavras no tamanho que você deixou"} />}</Show>
            <div>
              <h3 class="chama">{outros().length ? "Chame mais gente para o desafio" : "Desafie alguém a fechar do jeito dele"}</h3>
              <label class="nome">Seu nome, para saberem de quem é a conta<input type="text" maxlength="14" autocomplete="given-name" placeholder="Opcional" value={nome()} onChange={(e) => { batizar(e.currentTarget.value); e.currentTarget.value = nome(); }} /></label>
              <div class="acoes">
                <a class="botao cheio" href={`https://wa.me/?text=${encodeURIComponent(texto())}`} target="_blank" rel="noopener">Desafiar no WhatsApp</a>
                <Show when={podeImagem()}><button type="button" class="botao" disabled={!img()} onClick={comImagem}>Mandar com a imagem</button></Show>
                <button type="button" class="botao" onClick={copiar}>Copiar convite</button>
                <Show when={img()}>{(i) => <a class="botao" href={i().url} download="minha-conta-do-brasil.png">Baixar imagem</a>}</Show>
              </div>
              <p class="miudo">Quem abrir o link vê {outros().length ? "as propostas de vocês" : "a sua proposta"}, faz a própria conta e compara. O nome e as escolhas vão no link.</p>
              <p role="status">{aviso()}</p>
              <Social conta={pct()} fechou={falta() <= 0} />
              <Show when={outros().length}><h3>Você e {quem()}</h3><Comparar eu pessoas={[{ nome: "Você", conta: pct() }, ...outros()]} /></Show>
              <h3>Sua conta{jeito(pct()) && `: ${jeito(pct())}`}</h3>
              <p class="frase">{frase(resumo())}</p>
              <Lista t="Onde cortei" l={resumo().cortes} /><Lista t="Onde aumentei" l={resumo().altas} />
              <Show when={resumo().receita.v}><Lista t="O que entrou" l={[resumo().receita]} /></Show>
              <Show when={travas().length} fallback={<p>Você ainda não mudou nada para fechar a conta.</p>}>
                <h3>Para valer na vida real, seria preciso</h3>
                <ul class="lista"><For each={travas()}>{(id) => <li>{TEXTO[id]!.curta}</li>}</For></ul>
              </Show>
              <button type="button" class="botao" onClick={() => { setPct(inicio()); setPassos([]); setMexeu(false); fim.close(); }}>Começar de novo</button>
              <p class="miudo">É uma conta simples. Na vida real, cada corte e cada imposto muda o resto da economia.</p>
            </div>
          </div>
        </div>
      </dialog>
      <dialog ref={convite} class="dentro convite-jogo" aria-labelledby="convite-titulo">
        <Show when={grupo()[0]}>{(p) => (
          <div class="dentro-caixa">
            <h2 id="convite-titulo">{grupo().length > 1 ? `${juntar(grupo().slice(0, 3).map((o) => o.nome))}${grupo().length > 3 ? " e mais gente" : ""} já fizeram a conta. Falta a sua.` : faltaDe(p().conta) <= 0 ? `${p().nome} fechou a conta do Brasil. E você, fecharia como?` : `${p().nome} tentou fechar a conta do Brasil e não conseguiu. Você consegue?`}</h2>
            <p>Em 2025, faltaram {reais(faltaDe(inicio()))} para o governo federal pagar tudo. Corte gastos ou aumente o que entra, e depois compare.</p>
            <div class="acoes">
              <button type="button" class="botao cheio grande" onClick={() => comecar(inicio())}>Fazer a minha conta</button>
              <button type="button" class="botao" onClick={() => comecar({ ...p().conta })}>Partir da conta de {p().nome}</button>
            </div>
            <Show when={grupo().length === 1}><h3>A proposta de {p().nome}{jeito(p().conta) && `: ${jeito(p().conta)}`}</h3><p>{frase(resumir(p().conta, faltaDe(p().conta)), true)}</p></Show>
            <Comparar pessoas={grupo()} />
          </div>
        )}</Show>
      </dialog>
    </div>
  );
}

function Lista(p: { t: string; l: Mudanca[] }) {
  return (
    <Show when={p.l.length}>
      <h3>{p.t}</h3>
      <ul class="mudancas"><For each={p.l}>{(m) => <li><span>{m.nome}</span><b>{sinal(m)}</b><span>{reais(m.v)} a {m.v > 0 ? "mais" : "menos"}</span></li>}</For></ul>
    </Show>
  );
}
