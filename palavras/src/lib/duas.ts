import { CIDADES, ehDia, INFO, reaisInteiros } from "./cidades";
import { LETRAS } from "./contas";
import { acertos, gastarMaisAjuda, type Par } from "./regras-duas";
import type { Cidade } from "./regras-cidade";

const n1 = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 1 }), n0 = (v: number) => Math.round(v).toLocaleString("pt-BR");
export interface Pergunta { pergunta: string; gasto: string; valor: (v: number) => string; medida: string; ensina: string }
export const PERGUNTAS: Pergunta[] = [
  { pergunta: "Onde a escola ensina melhor?", gasto: "gasta em educação", valor: (v) => `Ideb ${n1(v)}`, medida: "nota da escola, de 0 a 10", ensina: "O Ideb é a nota das escolas públicas. Junta as provas de português e matemática com quantos alunos passam de ano." },
  { pergunta: "Onde morrem menos bebês?", gasto: "gasta em saúde", valor: (v) => n1(v), medida: "mortes a cada mil bebês", ensina: "Essa conta mostra se o pré-natal, o parto e o posto funcionam. Também pesam a renda das famílias e a água tratada." },
  { pergunta: "Onde há menos homicídios?", gasto: "gasta em segurança", valor: (v) => n1(v), medida: "homicídios por 100 mil moradores", ensina: "A polícia é do governo do estado, não da prefeitura. A cidade ajuda com guarda municipal, iluminação e cuidado com as ruas." },
  { pergunta: "Onde a água e o esgoto chegam a mais gente?", gasto: "gasta em água e esgoto", valor: (v) => `${n1(v)}%`, medida: "dos moradores na rede", ensina: "Muitas vezes quem paga a obra é a conta de água, e não a prefeitura. Por isso esse gasto pode ser bem pequeno." },
  { pergunta: "Qual prefeitura fecha melhor as contas?", gasto: "gasta com a administração", valor: (v) => `${v < 0 ? "Faltou" : "Sobrou"} R$ ${n1(Math.abs(v))}`, medida: "de cada R$ 100 que entraram", ensina: "Quando a prefeitura gasta mais do que recebe, ela usa o que tinha guardado ou fica devendo." },
];
export const moradores = (p: number) => (p >= 1e6 ? `${n1(p / 1e6)} ${p < 2e6 ? "milhão" : "milhões"} de moradores` : `${n0(p / 1e3)} mil moradores`);

/** A lição do par: quem foi melhor e quanto gasta perto da outra. */
export function licao(p: Par) {
  const w = p.op[p.certa]!, l = p.op[1 - p.certa]!, dif = l.r[p.a]! - w.r[p.a]!;
  return `${w.n} vai melhor e gasta ${reaisInteiros(Math.abs(dif))} ${dif > 0 ? "a menos" : "a mais"} por morador que ${l.n}.`;
}
/** A diferença em pessoas, só onde dá para contar sem inventar. */
export function emPessoas(p: Par) {
  const w = p.op[p.certa]!, l = p.op[1 - p.certa]!, d = Math.abs(l.m[p.a]! - w.m[p.a]!);
  if (p.a === 1 && d >= 1) return `De cada mil bebês, cerca de ${n0(d)} a mais fazem 1 ano em ${w.n}.`;
  if (p.a === 2) { const v = (d / 1e5) * l.p; if (v >= 5) return `Se ${l.n} tivesse a taxa de ${w.n}, seriam cerca de ${n0(v)} mortes a menos por ano.`; }
}
let ajuda: number[] | undefined;
export const chance = (a: number) => (ajuda ??= PERGUNTAS.map((_, i) => gastarMaisAjuda(CIDADES, i)))[a]!;

export const quadrados = (ps: Par[], r: number[]) => r.map((x, i) => (x === ps[i]!.certa ? "🟩" : "🟥")).join("");
/** A pergunta que vai na isca do convite: de preferência uma que a pessoa errou. */
export const isca = (ps: Par[], r: number[]) => ps[Math.max(0, r.findIndex((x, i) => x !== ps[i]!.certa))]!;
const ouu = (p: Par) => p.op.map((c: Cidade) => c.n).join(" ou ");
export const linkDuas = (origem: string, s: string, r: number[], nome: string) => `${origem}/cidade/?${new URLSearchParams({ s, a: `${r.join("")}~${nome}` })}`;
export function mensagemDuas(ps: Par[], r: number[], s: string, link: string) {
  const i = isca(ps, r);
  return [`${ehDia(s) ? `Qual das duas? ${s.slice(8)}/${s.slice(5, 7)}: acertei` : "Qual das duas? Acertei"} ${acertos(ps, r)} de 5 ${quadrados(ps, r)}`, "", `${PERGUNTAS[i.a]!.pergunta} ${ouu(i)}?`, "", "Responda às mesmas 5 perguntas:", link].join("\n");
}

/** Imagem de 1080 x 1350, com uma pergunta sem a resposta, para dar vontade de jogar. */
export async function cartazDuas(ps: Par[], r: number[]): Promise<Blob> {
  await document.fonts.load('800 60px "Anybody Variable"').catch(() => {});
  const c = document.createElement("canvas"), x = c.getContext("2d")!, n = acertos(ps, r), p = isca(ps, r), L = 56, larg = 968, tinta = "#1d0b33";
  c.width = 1080; c.height = 1350; x.fillStyle = n === 5 ? "#25d0b4" : "#b9a8ff"; x.fillRect(0, 0, 1080, 1350);
  const linha = (t: string, X: number, y: number, px: number, peso = 800, max = larg) => { for (; ; px -= 1) { x.font = `${peso} ${px}px "Anybody Variable", sans-serif`; if (x.measureText(t).width <= max || px < 14) break; } x.fillText(t, X, y); };
  x.fillStyle = tinta; linha(`Acertei ${n} de 5`, L, 146, 110);
  r.forEach((v, i) => { x.fillStyle = v === ps[i]!.certa ? "#25d0b4" : "#fff"; x.fillRect(L + i * 100, 184, 84, 84); x.strokeStyle = tinta; x.lineWidth = 5; x.strokeRect(L + i * 100, 184, 84, 84); x.fillStyle = tinta; const X = L + i * 100; x.lineWidth = 9; x.beginPath(); if (v === ps[i]!.certa) { x.moveTo(X + 22, 228); x.lineTo(X + 37, 244); x.lineTo(X + 63, 208); } else { x.moveTo(X + 25, 209); x.lineTo(X + 59, 243); x.moveTo(X + 59, 209); x.lineTo(X + 25, 243); } x.stroke(); x.lineWidth = 5; });
  linha("E você, sabe esta?", L, 372, 44, 700); linha(PERGUNTAS[p.a]!.pergunta, L, 446, 66);
  p.op.forEach((cid, i) => {
    const X = L + i * 492, w = 476; x.fillStyle = "#fff"; x.fillRect(X, 490, w, 590); x.strokeRect(X, 490, w, 590); x.fillStyle = tinta;
    const l = LETRAS[INFO[p.a]!.palavra]!, h = 380; x.save(); x.globalAlpha = 0.16; x.translate(X + 60, 890); x.rotate(-Math.PI / 2); x.scale(h / l.w, (w - 120) / l.h); x.fill(new Path2D(l.d)); x.restore();
    x.textAlign = "center"; linha("?", X + w / 2, 790, 220); x.textAlign = "left";
    linha(cid.n, X + 28, 968, 50, 800, w - 56); linha(`${PERGUNTAS[p.a]!.gasto}`, X + 28, 1008, 25, 600, w - 56); linha(`${reaisInteiros(cid.r[p.a]!)} por morador`, X + 28, 1050, 32, 800, w - 56);
  });
  linha("Qual das duas?", L, 1186, 64); linha(`Jogue: ${location.host}/cidade`, L, 1238, 34); linha("Números oficiais. Gasto da prefeitura em 2025.", L, 1292, 25, 500);
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error("sem imagem"))), "image/png"));
}
