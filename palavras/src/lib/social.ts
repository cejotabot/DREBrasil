// O que o servidor vai atender. Enquanto ele não existe, tudo aqui responde com DADOS INVENTADOS,
// e só com ?exemplo no endereço. Para ligar o servidor, troque o corpo das funções e mantenha as assinaturas.
import { FAIXA, faltaDe, IDS, inicio, ORDEM, type Conta } from "./desafio";
import { apurar, destaque, sortear, votos, type Apuracao, type Urna } from "./maioria";

export interface Proposta { id: string; conta: Conta }
export interface Minha { conta: Conta; geral: Urna; grupo: Urna }
export interface Geral extends Apuracao { destaque?: { conta: Conta; urna: Urna } }
type Tipo = "muita" | "pouca" | "fecha";
interface Guardado { conta?: Conta; vistas: string[]; visitas: number }

const CHAVE = "social-exemplo";
const tipo = (): Tipo | undefined => { const q = new URLSearchParams(location.search).get("exemplo"); return q === null ? undefined : q === "pouca" || q === "fecha" ? q : "muita"; };
/** A parte social só existe com ?exemplo até o servidor ficar pronto. */
export const ligado = () => tipo() !== undefined;
/** Mantém o exemplo ao trocar de página. */
export const comExemplo = (caminho: string) => { const t = tipo(); return t ? `${caminho}${caminho.includes("?") ? "&" : "?"}exemplo${t === "muita" ? "" : `=${t}`}` : caminho; };

let memoria: Guardado = { vistas: [], visitas: 0 };
const ler = (): Guardado => { try { return { ...memoria, ...JSON.parse(localStorage.getItem(CHAVE) ?? "{}") }; } catch { return memoria; } };
const gravar = (g: Guardado) => { memoria = g; try { localStorage.setItem(CHAVE, JSON.stringify(g)); } catch { /* sem armazenamento: vale só nesta página */ } };

/** Pessoas inventadas: cada uma mexe em poucas linhas até a conta dela fechar. */
let feitas: (Proposta & { votos: number; urna: Urna })[] | undefined;
function inventadas() {
  if (feitas) return feitas;
  const t = tipo(), n = t === "pouca" ? 63 : 240;
  let r = 4242; const a = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const chance: Conta = t === "fecha" ? { juros: 0.8, outras: 0.75, pessoal: 0.7, social: 0.6, inss: 0.68, repasses: 0.6, saude: 0.2, educacao: 0.2, receita: 0.8 } : { juros: 0.44, outras: 0.42, pessoal: 0.4, social: 0.36, inss: 0.38, repasses: 0.34, saude: 0.2, educacao: 0.17, receita: 0.46 };
  return (feitas = Array.from({ length: n }, (_, i) => {
    const conta = inicio(); let mexe = IDS.filter((id) => a() < chance[id]!);
    if (mexe.length < 2) mexe = ["juros", "receita"];
    for (const id of ["saude", "educacao"]) if (!mexe.includes(id) && a() < 0.22) conta[id] = 105 + Math.round(a() * 5) * 5;
    const peso = Object.fromEntries(mexe.map((id) => [id, 0.5 + a()]));
    for (let passo = 0; passo < 400 && faltaDe(conta) > 0; passo++) for (const id of mexe) conta[id] = Math.round(Math.min(FAIXA(id)[1], Math.max(FAIXA(id)[0], id === "receita" ? conta[id]! + peso[id]! * 1.4 : conta[id]! - peso[id]! * 2)));
    // Quem escolheu poucas linhas e zerou tudo ainda precisa fechar.
    while (faltaDe(conta) > 0) for (const id of ["receita", "juros", "outras"]) conta[id] = id === "receita" ? Math.min(150, conta[id]! + 2) : Math.max(0, conta[id]! - 3);
    const total = Math.floor(a() * 60), sim = Math.round(total * (0.2 + a() * 0.55));
    return { id: `ex${i}`, conta, votos: total, urna: { sim, nao: total - sim } };
  }));
}

/** Soma a minha proposta. Uma por aparelho: a nova troca a antiga e zera os votos. */
export async function entrar(conta: Conta): Promise<void> { gravar({ ...ler(), conta: { ...conta }, visitas: 0 }); }

export async function minha(): Promise<Minha | undefined> {
  const { conta, visitas } = ler();
  if (!conta) return;
  // No exemplo, os votos "chegam" a cada volta ao site.
  const [geral, grupo] = visitas < 1 ? [{ sim: 0, nao: 0 }, { sim: 0, nao: 0 }] : visitas < 2 ? [{ sim: 4, nao: 2 }, { sim: 1, nao: 0 }] : [{ sim: 30, nao: 18 }, { sim: 8, nao: 2 }];
  return { conta, geral, grupo };
}
/** Chamar uma vez por página aberta. */
export async function voltar(): Promise<void> { const g = ler(); if (g.conta) gravar({ ...g, visitas: g.visitas + 1 }); }

export async function paraVotar(): Promise<Proposta[]> { return sortear(inventadas(), new Set(ler().vistas)).map(({ id, conta }) => ({ id, conta })); }
/** sim: undefined quando a pessoa pulou. doGrupo: veio de um pedido de voto e conta separado. */
export async function votar(id: string, sim: boolean | undefined, doGrupo = false): Promise<void> {
  void sim; void doGrupo;
  const g = ler(); gravar({ ...g, vistas: [...new Set([...g.vistas, id])] });
}
/** Já votei (ou pulei) esta proposta neste aparelho? */
export async function jaVotei(id: string): Promise<boolean> { return ler().vistas.includes(id); }
export async function geral(): Promise<Geral> {
  const l = inventadas(), eu = ler().conta, d = destaque(l);
  return { ...apurar([...l.map((p) => p.conta), ...(eu ? [eu] : [])]), destaque: d && { conta: d.conta, urna: d.urna } };
}
export { votos };

/** O pedido de voto leva a proposta no próprio link. */
export const linkVoto = (origem: string, c: Conta) => `${origem}${comExemplo(`/jogo/?voto=${ORDEM.map((id) => c[id]).join("-")}`)}`;
