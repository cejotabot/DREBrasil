import { Indicador } from "@/components/Cartoes";
import { Explorador, type Visao } from "@/components/Explorador";
import { Medidor } from "@/components/Medidor";
import { ANO, type Base, carregarReceitas, type Filtro, filtrar, totais, variacao } from "@/lib/explorar";
import { moeda, pct, sinal } from "@/lib/formato";

const VISOES: Visao[] = [
  { id: "tipo", nome: "Tipo", niveis: [["origem", "Tipo de receita"], ["especie", "Subtipo"], ["item", "Receita"], ["parcela", "Parcela"]] },
  { id: "receita", nome: "Imposto", niveis: [["item", "Imposto ou fonte"], ["parcela", "Parcela"]] },
  { id: "orgao", nome: "Quem arrecada", niveis: [["orgao", "Órgão"], ["item", "Receita"]] },
];

function indicadores(b: Base, filtros: Filtro[]) {
  const atual = filtrar(b.atual, filtros);
  const t = totais(atual);
  const v = variacao(t.v, totais(filtrar(b.antes, filtros)).v, b.inflacao);
  const emprestimos = totais(atual.filter((l) => l.c.origem === "credito")).v;
  return (
    <>
      <Indicador titulo={filtros.length ? "Entrou" : "Entrou, ao todo"} valor={moeda(t.v)}
        legenda={filtros.length ? "Neste recorte." : "Com empréstimos, sem a rolagem da dívida."} />
      {filtros.length ? (
        <Indicador titulo="Parte do total" valor={pct(t.v / totais(b.atual).v)} legenda="De tudo o que entrou."
          visual={<Medidor valor={t.v} max={totais(b.atual).v} />} />
      ) : (
        <Indicador titulo="Veio de dívida nova" valor={pct(emprestimos / t.v)} visual={<Medidor valor={emprestimos} max={t.v} />}
          legenda={`${moeda(emprestimos)} emprestados. O resto, ${moeda(t.v - emprestimos)}, foi arrecadado.`} />
      )}
      <Indicador titulo={`Sobre ${ANO - 1}`} valor={v === null ? "—" : sinal(v)} legenda="Já descontada a inflação." />
      <Indicador titulo="Do previsto" valor={t.base > 0 ? pct(t.v / t.base, 0) : "—"}
        visual={<Medidor valor={t.v} max={Math.max(t.base, t.v) || 1} marca={t.base} />} legenda={`Previsto: ${moeda(t.base)}.`} />
    </>
  );
}

export function Arrecadacao() {
  return <Explorador carregar={carregarReceitas} visoes={VISOES} valor="Entrou" razao="do previsto"
    mudancas={["item", "O que mais mudou, por imposto ou fonte"]} indicadores={indicadores} />;
}
