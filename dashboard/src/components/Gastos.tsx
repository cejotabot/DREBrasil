import { Indicador } from "@/components/Cartoes";
import { Explorador, type Visao } from "@/components/Explorador";
import { Medidor } from "@/components/Medidor";
import { ANO, type Base, carregarGastos, type Filtro, filtrar, totais, variacao } from "@/lib/explorar";
import { moeda, pct, sinal } from "@/lib/formato";

const VISOES: Visao[] = [
  { id: "area", nome: "Área", niveis: [["funcao", "Área"], ["subfuncao", "Subárea"], ["programa", "Programa"], ["acao", "Ação"]] },
  { id: "orgao", nome: "Órgão", niveis: [["orgao", "Órgão"], ["uo", "Unidade"], ["acao", "Ação"]] },
  { id: "tipo", nome: "Tipo", niveis: [["tipo", "Tipo de despesa"], ["funcao", "Área"], ["acao", "Ação"]] },
];

function indicadores(b: Base, filtros: Filtro[]) {
  const t = totais(filtrar(b.atual, filtros));
  const antes = totais(filtrar(b.antes, filtros));
  const v = variacao(t.v, antes.v, b.inflacao);
  return (
    <>
      <Indicador titulo="Pago" valor={moeda(t.v)} legenda={filtros.length ? "Neste recorte." : "Sem a rolagem da dívida."} />
      <Indicador titulo={`Sobre ${ANO - 1}`} valor={v === null ? "—" : sinal(v)} legenda="Já descontada a inflação." />
      <Indicador titulo="Pago do autorizado" valor={t.base > 0 ? pct(t.v / t.base, 0) : "—"}
        visual={<Medidor valor={t.v} max={t.base || 1} />} legenda={`Autorizado: ${moeda(t.base)}.`} />
      <Indicador titulo="Reservado e não pago" valor={moeda(t.emp - t.v)}
        legenda="Empenhado em 2025 que não foi pago no ano. Parte vira conta para os anos seguintes." />
    </>
  );
}

export function Gastos() {
  return <Explorador carregar={carregarGastos} visoes={VISOES} valor="Pago" razao="do autorizado"
    mudancas={["programa", "O que mais mudou, por programa"]} indicadores={indicadores} />;
}
