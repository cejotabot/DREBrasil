// Junta os valores oficiais (../dre/src/dados/rtn.json) com o desenho de cada palavra, para esticar sem perder a borda.
import fs from "node:fs";
import * as fontkit from "fontkit";
import wawoff2 from "wawoff2";

const rtn = JSON.parse(fs.readFileSync(new URL("../../dre/src/dados/rtn.json", import.meta.url)));
const L = rtn.periodos.find((p) => p.id === "2025").linhas;
const woff = fs.readFileSync(new URL("../node_modules/@fontsource-variable/anybody/files/anybody-latin-standard-normal.woff2", import.meta.url));
const fonte = fontkit.create(Buffer.from(await wawoff2.decompress(woff)));

function desenho(texto) {
  const n = texto.length, f = fonte.getVariation({ wdth: n <= 6 ? 140 : n <= 10 ? 100 : 60, wght: 900 });
  const run = f.layout(texto);
  let x = 0, cmds = [], X = [], Y = [];
  run.glyphs.forEach((g, i) => {
    for (const { command, args } of g.path.commands) {
      const a = args.map((v, k) => (k % 2 ? -v : v + x));
      a.forEach((v, k) => (k % 2 ? Y : X).push(v));
      cmds.push([{ moveTo: "M", lineTo: "L", quadraticCurveTo: "Q", bezierCurveTo: "C", closePath: "Z" }[command], a]);
    }
    x += run.positions[i].xAdvance;
  });
  const x0 = Math.min(...X), y0 = Math.min(...Y);
  return {
    w: Math.round(Math.max(...X) - x0), h: Math.round(Math.max(...Y) - y0),
    d: cmds.map(([c, a]) => c + a.map((v, k) => Math.round(v - (k % 2 ? y0 : x0))).join(" ")).join(""),
  };
}

// [palavra, nomes dos itens na planilha do Tesouro que ela soma]
const ITENS = {
  inss: [["URBANOS", "Trabalhadores urbanos"], ["RURAIS", "Trabalhadores rurais"]],
  repasses: [["FUNDOS DE PARTICIPAÇÃO", "Fundos de estados e municípios (FPE e FPM)"], ["PETRÓLEO", "Petróleo e recursos naturais"], ["FUNDOS REGIONAIS E OUTROS", "Fundos do Norte, Nordeste e Centro-Oeste", "Demais"], ["SALÁRIO-EDUCAÇÃO", "Salário-educação"]],
  pessoal: [["SALÁRIOS E APOSENTADORIAS", "Salários, aposentadorias e pensões"], ["BENEFÍCIOS", "Benefícios, como vale-alimentação e plano de saúde"]],
  social: [["BOLSA FAMÍLIA", "Bolsa Família"], ["BPC", "BPC, para idosos e pessoas com deficiência"], ["SEGURO-DESEMPREGO", "Seguro-desemprego"], ["ABONO SALARIAL", "Abono salarial"], ["OUTRAS AÇÕES", "Outras ações de assistência social"]],
  outras: [["PRECATÓRIOS", "Dívidas perdidas na Justiça (precatórios)"], ["SUBSÍDIOS", "Subsídios e crédito rural"], ["JUSTIÇA E CONGRESSO", "Justiça, Congresso e Ministério Público (sem salários)"], ["TRANSPORTE", "Estradas e transporte"], ["DEFESA", "Defesa"], ["CIÊNCIA", "Ciência e tecnologia"], ["APOIO A ESTADOS", "Apoio extra a estados e municípios"], ["ADMINISTRAÇÃO", "Administração do governo"], ["EMERGÊNCIAS", "Gastos de emergência"], ["SEGURANÇA", "Segurança pública"], ["TODO O RESTO", "Demais"]],
  saude: [["OBRIGATÓRIO", "Gastos obrigatórios do SUS"], ["AJUSTÁVEL", "Gastos que o governo pode ajustar"]],
  educacao: [["FUNDEB", "Fundeb (educação básica)"], ["AJUSTÁVEL", "Gastos que o governo pode ajustar"], ["MERENDA E OUTROS", "Gastos obrigatórios, como a merenda"], ["FIES", "Financiamento estudantil (Fies)"]],
  receita: [["IMPOSTO DE RENDA", "Imposto de Renda"], ["INSS", "Contribuição para o INSS"], ["COFINS E PIS", "Cofins e PIS"], ["IPI, IOF E IMPORTAÇÃO", "IPI, importação e IOF"], ["CSLL", "Contribuição sobre o lucro (CSLL)"], ["PETRÓLEO", "Petróleo e recursos naturais"], ["ESTATAIS", "Lucro das estatais"], ["OUTROS", "Salário-educação", "Demais"]],
};
const GASTOS = { inss: "INSS", juros: "JUROS", repasses: "ESTADOS E CIDADES", pessoal: "SERVIDORES", social: "AJUDA SOCIAL", outras: "OUTROS", saude: "SAÚDE", educacao: "EDUCAÇÃO" };

const letras = {}, usa = (t) => ((letras[t] ??= desenho(t)), t);
const itens = (id) => (ITENS[id] ?? []).map(([t, ...nomes]) => {
  const v = nomes.map((n) => { const i = L[id].itens.find((i) => i[0] === n); if (!i) throw Error(`${id}: falta "${n}"`); return i[1]; });
  return { palavra: usa(t), v: v.reduce((a, b) => a + b, 0) };
}).sort((a, b) => b.v - a.v);
const confere = (id, lista) => { const s = lista.reduce((a, i) => a + i.v, 0); if (lista.length && Math.abs(s - Math.abs(L[id].v)) > 1) throw Error(`${id}: ${s} != ${L[id].v}`); return lista; };

const gastos = Object.entries(GASTOS).map(([id, t]) => ({ id, palavra: usa(t), v: Math.abs(L[id].v), itens: confere(id, itens(id)) })).sort((a, b) => b.v - a.v);
const receita = { v: L.receita.v, itens: confere("receita", itens("receita")) }, ajustes = L.ajustes.v, falta = -L.resultado.v;
const conta = gastos.reduce((a, g) => a + g.v, 0) - receita.v - ajustes;
if (Math.abs(conta - falta) > 1) throw Error(`não fecha: ${conta} != ${falta}`);
["ENTROU", "FALTOU", "SEGURANÇA", "ÁGUA", "CONTAS"].forEach(usa);
fs.writeFileSync(new URL("../src/dados/contas.json", import.meta.url), JSON.stringify({ gastos, receita, ajustes, falta, letras }));
console.log("ok, falta", falta, "| maior desenho", Math.max(...Object.values(letras).map((l) => l.d.length)));
