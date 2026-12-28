import { FALTA, GASTOS, LETRAS, RECEITA, reais, TEXTO, TOTAL } from "./contas";
import { briga, combina, faltaDe, jeito, juntar, pcTexto, type Conta, type Pessoa } from "./desafio";
import { porCem, type Apuracao } from "./maioria";

export interface Mudanca { id: string; nome: string; pc: number; v: number }
export interface Resumo { cortes: Mudanca[]; altas: Mudanca[]; iguais: string[]; receita: Mudanca; falta: number }

const soma = (l: Mudanca[]) => l.reduce((a, m) => a + Math.abs(m.v), 0);
export const sinal = (m: Mudanca) => `${m.pc > 0 ? "+" : "−"}${Math.abs(m.pc)}%`;

export const acao = (m: Mudanca) => (m.pc === -100 ? "Zerei" : `${m.pc > 0 ? "Aumentei" : m.id === "receita" ? "Reduzi" : "Cortei"} ${Math.abs(m.pc)}%`);

/** pct: 100 é o valor de 2025. */
export function resumir(pct: Record<string, number>, falta: number): Resumo {
  const m = (id: string, v: number): Mudanca => ({ id, nome: TEXTO[id]!.nome, pc: pct[id]! - 100, v: (v * (pct[id]! - 100)) / 100 });
  const g = GASTOS.map((x) => m(x.id, x.v));
  return {
    cortes: g.filter((x) => x.v < 0).sort((a, b) => a.v - b.v), altas: g.filter((x) => x.v > 0).sort((a, b) => b.v - a.v),
    iguais: g.filter((x) => !x.v).map((x) => x.nome), receita: m("receita", RECEITA.v), falta,
  };
}

/** "Cortei R$ 620 bi e arrecadei R$ 348 bi a mais." Com `outra`, fala de outra pessoa: "Cortou...". */
export function frase(r: Resumo, outra = false) {
  const p: string[] = [], v = outra ? ["cortou", "aumentou", "arrecadou"] : ["cortei", "aumentei", "arrecadei"];
  if (r.cortes.length) p.push(`${v[0]} ${reais(soma(r.cortes))}`);
  if (r.altas.length) p.push(`${v[1]} ${reais(soma(r.altas))} em gastos`);
  if (r.receita.v) p.push(`${v[2]} ${reais(r.receita.v)} a ${r.receita.v > 0 ? "mais" : "menos"}`);
  if (!p.length) return outra ? "Não mudou nada." : "Não mudei nada.";
  const t = juntar(p);
  return t[0]!.toUpperCase() + t.slice(1) + ".";
}

/** O convite: quem recebe joga a própria conta e compara. */
export function mensagem(eu: Pessoa, outros: Pessoa[], link: string) {
  const r = resumir(eu.conta, faltaDe(eu.conta)), fechou = r.falta <= 0;
  const lista = [...[...r.cortes, ...r.altas].map((m) => `• ${m.nome}: ${sinal(m)}`), ...(r.receita.v ? [`• Arrecadação: ${sinal(r.receita)}`] : [])];
  const id = outros.length ? briga([eu, ...outros]) : undefined;
  const abre = outros.length === 1 ? `Eu e ${outros[0]!.nome} fizemos a conta do Brasil: ${combina(eu.conta, outros[0]!.conta)}% de acordo.`
    : outros.length ? `Já são ${outros.length + 1} propostas para a conta do Brasil: ${juntar([...outros.map((o) => o.nome), "eu"])}.`
    : fechou ? "Fechei a conta do Brasil do meu jeito. Duvido você fechar do seu!" : `Tentei fechar a conta do Brasil e ainda faltam ${reais(r.falta)}. Você consegue?`;
  return [abre, ...(id ? [`Maior discordância: ${TEXTO[id]!.nome}.`] : []), "", ...(lista.length ? ["Minha proposta:", ...lista, ""] : []), outros.length ? "Falta a sua. Jogue e compare:" : "Jogue a sua e veja se a gente combina:", link].join("\n");
}

/** Cartaz de 1080 x 1350. Cada faixa guarda o tamanho de 2025: listras são o que saiu, branco é o que entrou a mais. */
export async function cartaz(pct: Record<string, number>, r: Resumo): Promise<Blob> {
  await document.fonts.load('800 60px "Anybody Variable"').catch(() => {});
  const c = document.createElement("canvas"), x = c.getContext("2d")!, fechou = r.falta <= 0;
  c.width = 1080; c.height = 1350;
  const tinta = "#1d0b33", L = 56, R = 1024, larg = R - L, palavra = 600;
  x.fillStyle = fechou ? "#25d0b4" : "#ff8fc0"; x.fillRect(0, 0, 1080, 1350); x.fillStyle = tinta;
  const letra = (px: number, peso = 800) => (x.font = `${peso} ${px}px "Anybody Variable", sans-serif`);
  const linha = (t: string, y: number, px: number, peso = 800, max = larg) => { for (; ; px -= 1) { letra(px, peso); if (x.measureText(t).width <= max || px < 18) break; } x.fillText(t, L, y); };
  linha(fechou ? "Fechei a conta do Brasil" : `Ainda faltam ${reais(r.falta)}`, 112, 76);
  letra(34, 600);
  const ls = [""]; for (const w of `Faltavam ${reais(FALTA)}. ${frase(r)}${jeito(pct) ? ` Meu jeito: ${jeito(pct)}.` : ""}`.split(" ")) { const t = `${ls.at(-1)} ${w}`.trim(); if (x.measureText(t).width > larg) ls.push(w); else ls[ls.length - 1] = t; }
  ls.forEach((t, i) => x.fillText(t, L, 162 + i * 42));

  const topo = 172 + ls.length * 42, vao = 8, area = 1176 - topo - vao * GASTOS.length;
  const alturas = GASTOS.map((g) => (g.v * Math.max(100, pct[g.id]!)) / 100), rec = 74, k = (area - rec) / alturas.reduce((a, b) => a + b, 0);
  const rotulo = (m: Mudanca | undefined, y: number, h: number) => {
    x.textBaseline = "middle"; x.fillStyle = tinta;
    const X = L + palavra + 24, meio = y + h / 2 + 2;
    if (!m) { letra(24, 500); x.fillText("não mexi", X, meio); }
    else if (h >= 78) { letra(42, 900); x.fillText(acao(m), X, meio - 18); letra(27, 600); x.fillText(`${reais(m.v)} a ${m.v > 0 ? "mais" : "menos"}`, X, meio + 24); }
    else { const px = Math.min(32, Math.max(23, h * 0.75)); letra(Math.min(px, 25), 900); x.fillText(acao(m), X, meio); const w = x.measureText(acao(m)).width; letra(22, 600); x.fillText(reais(m.v), X + w + 12, meio); }
    x.textBaseline = "alphabetic";
  };
  let y = topo;
  GASTOS.forEach((g, i) => {
    const h = alturas[i]! * k, antes = g.v * k, agora = (antes * pct[g.id]!) / 100, l = LETRAS[g.palavra]!, m = [...r.cortes, ...r.altas].find((z) => z.id === g.id);
    if (agora < antes) {
      x.save(); x.beginPath(); x.rect(L, y + agora, palavra, antes - agora); x.clip(); x.strokeStyle = tinta; x.globalAlpha = 0.45; x.lineWidth = 4;
      for (let a = -antes; a < palavra + antes; a += 16) { x.beginPath(); x.moveTo(L + a, y + antes); x.lineTo(L + a + antes, y); x.stroke(); }
      x.restore();
      if (agora < 4) { x.save(); letra(Math.min(40, Math.max(20, antes * 0.8))); const t = `${g.palavra}: zerei`, w = x.measureText(t).width; x.fillStyle = fechou ? "#25d0b4" : "#ff8fc0"; x.fillRect(L, y, w + 16, antes); x.fillStyle = tinta; x.textBaseline = "middle"; x.fillText(t, L, y + antes / 2 + 2); x.restore(); }
    } else if (m) { x.fillStyle = "#fff"; x.fillRect(L, y, palavra, agora); x.fillStyle = tinta; }
    if (agora >= 4) { x.save(); x.translate(L, y); x.scale(palavra / l.w, (agora - 2) / l.h); x.fill(new Path2D(l.d)); x.restore(); }
    rotulo(m, y, h); y += h + vao;
  });
  // Arrecadação em faixa própria, para não se confundir com gasto.
  x.fillStyle = tinta; x.fillRect(L, y + 4, larg, rec); x.fillStyle = "#fff"; x.textBaseline = "middle"; letra(34);
  x.fillText("O que entrou", L + 20, y + 4 + rec / 2 + 2); x.textAlign = "right";
  letra(30, 700); x.fillText(r.receita.v ? `${acao(r.receita)}: ${reais(r.receita.v)} a ${r.receita.v > 0 ? "mais" : "menos"}` : "não mexi", R - 20, y + 4 + rec / 2 + 2);
  x.textAlign = "left"; x.textBaseline = "alphabetic"; x.fillStyle = tinta;
  linha("Listras: o que cortei. Fundo branco: o que aumentei.", 1222, 25, 600);
  linha(fechou ? "Duvido você fechar do seu jeito" : "Você consegue fechar?", 1270, 42);
  linha(`Jogue: ${location.host}/jogo`, 1308, 32);
  linha("Governo federal, valores de 2025. Fonte: Tesouro Nacional.", 1336, 21, 500);
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error("sem imagem"))), "image/png"));
}

/** Até quatro propostas lado a lado, na mesma escala. A linha branca é o que entra em cada uma. */
export async function cartazGrupo(todos: Pessoa[]): Promise<Blob> {
  await document.fonts.load('800 60px "Anybody Variable"').catch(() => {});
  const l = todos.slice(0, 4), c = document.createElement("canvas"), x = c.getContext("2d")!, tinta = "#1d0b33", L = 48, larg = 984;
  c.width = 1080; c.height = 1350; x.fillStyle = "#ff8fc0"; x.fillRect(0, 0, 1080, 1350); x.fillStyle = tinta;
  const linha = (t: string, X: number, y: number, px: number, peso = 800, max = larg) => { for (; ; px -= 1) { x.font = `${peso} ${px}px "Anybody Variable", sans-serif`; if (x.measureText(t).width <= max || px < 14) break; } x.fillText(t, X, y); };
  const dois = todos.length === 2, id = briga(todos);
  linha(dois ? `${combina(l[0]!.conta, l[1]!.conta)}% de acordo` : `${todos.length} propostas`, L, 112, 88, 900);
  linha("para fechar a conta do Brasil", L, 166, 44);
  const vao = 20, w = (larg - vao * (l.length - 1)) / l.length, topo = 300, alt = 790;
  const gasto = (p: Pessoa) => GASTOS.reduce((a, g) => a + (g.v * p.conta[g.id]!) / 100, 0), max = Math.max(TOTAL, ...l.map(gasto), ...l.map((p) => (RECEITA.v * p.conta.receita!) / 100));
  l.forEach((p, i) => {
    const X = L + i * (w + vao), f = faltaDe(p.conta), k = (alt - 12) / max, tag = l.length > 2 ? 66 : 92, pw = w - 24 - tag;
    x.fillStyle = f <= 0 ? "#25d0b4" : "#ffc4de"; x.fillRect(X, 196, w, topo - 196 + alt + 62); x.fillStyle = tinta;
    linha(p.nome, X + 12, 240, 40, 900, w - 24); linha(f <= 0 ? "fechou" : `faltam ${reais(f)}`, X + 12, 276, 27, 600, w - 24);
    let y = topo;
    for (const g of GASTOS) {
      const h = (g.v * p.conta[g.id]! * k) / 100, letra = LETRAS[g.palavra]!, n = p.conta[g.id]!;
      if (h >= 3) { x.save(); x.translate(X + 12, y + 1); x.scale(pw / letra.w, (h - 3) / letra.h); x.fill(new Path2D(letra.d)); x.restore(); }
      if (n !== 100 && h >= 12) { x.textBaseline = "middle"; linha(pcTexto(n), X + 12 + pw + 8, y + h / 2 + 1, l.length > 2 ? 23 : 30, 800, tag - 6); x.textBaseline = "alphabetic"; }
      y += h;
    }
    x.fillStyle = "#fff"; x.fillRect(X, topo + (RECEITA.v * p.conta.receita! * k) / 100 - 2, w, 5); x.fillStyle = tinta;
    const zer = GASTOS.filter((g) => !p.conta[g.id]).map((g) => TEXTO[g.id]!.nome);
    linha(`Entrou: ${pcTexto(p.conta.receita!)}`, X + 12, topo + alt + 24, 25, 700, w - 24);
    if (zer.length) linha(`Zerou: ${zer.join(", ")}`, X + 12, topo + alt + 50, 22, 600, w - 24);
  });
  linha(id ? `Maior discordância: ${TEXTO[id]!.nome}` : "Todo mundo igual", L, 1198, 32, 700);
  linha("Falta a sua. Jogue e compare:", L, 1250, 44);
  linha(`${location.host}/jogo`, L, 1292, 34);
  linha("Linha branca: o que entra. Governo federal, valores de 2025. Fonte: Tesouro Nacional.", L, 1328, 21, 500);
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error("sem imagem"))), "image/png"));
}

export function conviteVoto(c: Conta, link: string) {
  const r = resumir(c, faltaDe(c));
  return ["Fechei a conta do Brasil e botei em votação. Passa ou não passa?", "", ...[...r.cortes, ...r.altas].map((m) => `• ${m.nome}: ${sinal(m)}`), ...(r.receita.v ? [`• Arrecadação: ${sinal(r.receita)}`] : []), "", "Vote aqui:", link].join("\n");
}

/** A conta da maioria em 1080 x 1350. Enquanto os dados forem inventados, a imagem diz isso. */
export async function cartazMaioria(a: Apuracao): Promise<Blob> {
  await document.fonts.load('800 60px "Anybody Variable"').catch(() => {});
  const c = document.createElement("canvas"), x = c.getContext("2d")!, falta = faltaDe(a.conta), L = 56, larg = 968, tinta = "#1d0b33";
  c.width = 1080; c.height = 1350; x.fillStyle = falta <= 0 ? "#25d0b4" : "#ff8fc0"; x.fillRect(0, 0, 1080, 1350);
  const linha = (t: string, X: number, y: number, px: number, peso = 800, max = larg) => { for (; ; px -= 1) { x.font = `${peso} ${px}px "Anybody Variable", sans-serif`; if (x.measureText(t).width <= max || px < 14) break; } x.fillText(t, X, y); };
  x.fillStyle = tinta; x.fillRect(0, 0, 1080, 48); x.fillStyle = "#fff"; linha("DADOS DE EXEMPLO: pessoas e votos inventados", L, 33, 25, 700); x.fillStyle = tinta;
  linha(falta > 0 ? "Cada um fechou a sua." : "A conta da maioria", L, 128, 66); linha(falta > 0 ? `Juntos, faltam ${reais(falta)}.` : "do Brasil fechou.", L, 200, 66);
  linha("Só vale o corte que pelo menos metade das pessoas fez.", L, 248, 30, 600);
  const gasto = GASTOS.reduce((s, g) => s + (g.v * a.conta[g.id]!) / 100, 0), entra = (RECEITA.v * a.conta.receita!) / 100, k = 850 / Math.max(TOTAL, gasto, entra);
  let y = 278;
  for (const g of GASTOS) {
    const h = (g.v * a.conta[g.id]! * k) / 100, l = LETRAS[g.palavra]!, n = a.contagem[g.id]!, corta = n.cortou >= n.aumentou;
    if (h >= 4) { x.save(); x.translate(L, y + 1); x.scale(640 / l.w, (h - 4) / l.h); x.fill(new Path2D(l.d)); x.restore(); }
    x.textBaseline = "middle"; linha(`${porCem(corta ? n.cortou : n.aumentou, a.total)} de 100 ${corta ? "cortaram" : "aumentaram"}`, L + 664, y + h / 2 + 1, Math.min(30, Math.max(18, h * 0.8)), 700, larg - 664); x.textBaseline = "alphabetic";
    y += h;
  }
  x.fillStyle = "#fff"; x.fillRect(L, 278 + entra * k - 3, 650, 6); x.fillStyle = tinta;
  linha("Linha branca: o que entra.", L, 1176, 27, 600); linha("E você, cortaria o quê?", L, 1232, 46); linha(`Jogue: ${location.host}/jogo`, L, 1274, 32);
  linha(`${a.total} propostas. É quem jogou, não é pesquisa. Valores de 2025, Tesouro Nacional.`, L, 1316, 22, 500);
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error("sem imagem"))), "image/png"));
}
