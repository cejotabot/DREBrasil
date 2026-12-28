import cruas from "../dados/cidades.json";
import { AREAS, darNotas, escrever, notas, pontos, RIVAIS, vitorias, type Cidade, type Montada } from "./regras-cidade";
import { LETRAS } from "./contas";

export const CIDADES = darNotas(cruas as Omit<Cidade, "g">[]);
export const FONTE = "https://orcamentobrasileiro.com.br";
const n1 = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
export interface Area { palavra: string; nome: string; de: string; emoji: string; medida: (v: number) => string }
export const INFO: Area[] = [
  { palavra: "EDUCAÇÃO", nome: "Educação", de: "a educação", emoji: "🏫", medida: (v) => `Ideb ${n1(v)}` },
  { palavra: "SAÚDE", nome: "Saúde", de: "a saúde", emoji: "🏥", medida: (v) => `${n1(v)} mortes de bebês por mil` },
  { palavra: "SEGURANÇA", nome: "Segurança", de: "a segurança", emoji: "🚓", medida: (v) => `${n1(v)} homicídios por 100 mil` },
  { palavra: "ÁGUA", nome: "Água e esgoto", de: "a água e o esgoto", emoji: "🚰", medida: (v) => `${n1(v)}% de cobertura` },
  { palavra: "CONTAS", nome: "Contas em dia", de: "as contas", emoji: "💰", medida: (v) => (v < 0 ? `faltaram R$ ${n1(-v)} de cada R$ 100` : `sobraram R$ ${n1(v)} de cada R$ 100`) },
];
export const reaisInteiros = (v: number) => `R$ ${v.toLocaleString("pt-BR")}`;
export const lugar = (c: Cidade) => `${c.n} (${c.uf})`;
/** O dia no fuso de Brasília: a meia-noite vale para todo mundo ao mesmo tempo. */
export const hoje = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
export const ehDia = (s: string) => /^\d{4}-\d\d-\d\d$/.test(s);
export const novaSemente = () => crypto.getRandomValues(new Uint32Array(1))[0]!.toString(36);
/** "ganhou de 3 das 5 rivais" */
export const feito = (v: number) => (v >= RIVAIS ? "ganhou de todas as rivais" : v ? `ganhou de ${v} das ${RIVAIS} rivais` : "não ganhou de nenhuma rival");

export const linkCidade = (origem: string, s: string, m: Montada, nome: string) => `${origem}/cidade/dificil/?${new URLSearchParams({ s, j: `${escrever(m)}~${nome}` })}`;
export function mensagemCidade(m: Montada, adv: Cidade[], s: string, link: string) {
  const v = vitorias(m, adv);
  return [`${ehDia(s) ? `Desafio de ${s.slice(8)}/${s.slice(5, 7)}: minha` : "Minha"} cidade fez ${pontos(m)} pontos e ${feito(v)}${v >= RIVAIS ? " 🏆" : ""}`, adv.map((_, i) => (i < v ? "🟩" : "🟥")).join(""), "",
    ...m.map((c, a) => `${INFO[a]!.emoji} ${INFO[a]!.nome}: ${c ? `${c.g[a]}, de ${lugar(c)}` : "0, ficou sem"}`), "", "Com os mesmos sorteios, você faz mais pontos?", link].join("\n");
}

/** Imagem de 1080 x 1350: cada palavra é um prédio, e a altura é a nota. */
export async function cartazCidade(m: Montada, adv: Cidade[]): Promise<Blob> {
  await document.fonts.load('800 60px "Anybody Variable"').catch(() => {});
  const c = document.createElement("canvas"), x = c.getContext("2d")!, f = vitorias(m, adv), v = notas(m), L = 56, larg = 968, tinta = "#1d0b33";
  c.width = 1080; c.height = 1350; x.fillStyle = f >= RIVAIS ? "#25d0b4" : "#b9a8ff"; x.fillRect(0, 0, 1080, 1350); x.fillStyle = tinta;
  const linha = (t: string, X: number, y: number, px: number, peso = 800, max = larg) => { for (; ; px -= 1) { x.font = `${peso} ${px}px "Anybody Variable", sans-serif`; if (x.measureText(t).width <= max || px < 13) break; } x.fillText(t, X, y); };
  linha(`Minha cidade: ${pontos(m)} pontos`, L, 122, 78); linha(f >= RIVAIS ? "Campeã: ganhou de todas!" : `${feito(f)[0]!.toUpperCase()}${feito(f).slice(1)}`, L, 200, 60);
  const chao = 1000, alto = 730, col = larg / AREAS.length;
  m.forEach((cid, a) => {
    const l = LETRAS[INFO[a]!.palavra]!, X = L + a * col, w = col - 16, h = Math.max(6, (v[a]! / 100) * alto);
    x.save(); x.translate(X, chao); x.rotate(-Math.PI / 2); x.scale(h / l.w, w / l.h); x.fill(new Path2D(l.d)); x.restore();
    linha(cid ? String(v[a]) : "0", X, chao + 58, 44, 800, w);
    const pal = (cid ? cid.n : `Sem ${INFO[a]!.nome.toLowerCase()}`).split(" "), ls: string[] = [""];
    x.font = '700 24px "Anybody Variable", sans-serif';
    for (const p of pal) { const t = `${ls.at(-1)} ${p}`.trim(); if (x.measureText(t).width > w && ls.at(-1)) ls.push(p); else ls[ls.length - 1] = t; }
    ls.slice(0, 3).forEach((t, i) => linha(t, X, chao + 94 + i * 27, 24, 700, w));
  });
  x.fillRect(L, chao + 6, larg, 5);
  linha("A altura são os pontos, de 0 a 100. Cada parte é de uma cidade real.", L, 1208, 27, 600);
  linha("Você monta uma melhor?", L, 1266, 46); linha(`Jogue: ${location.host}/cidade/dificil`, L, 1308, 30);
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error("sem imagem"))), "image/png"));
}
