import { For, type JSX } from "solid-js";
import { Badge } from "@/components/ui/badge";
import { Bloco, Indicador } from "@/components/Cartoes";
import { Medidor } from "@/components/Medidor";
import { moeda, num, pct, sinal } from "@/lib/formato";
import { ANO, areas, bruta, despesa, despesaVariacao, limite, meta, porTipo, receita, ref, resultado } from "@/lib/painel";

const OB = "https://orcamentobrasileiro.com.br";

/** "✓ Cumprido" / "! Atenção": estado sempre com sinal e palavra, nunca só cor. */
function Estado(props: { tom: "ok" | "atencao"; children: JSX.Element }) {
  return (
    <Badge variant="outline" class={props.tom === "ok" ? "border-ok/40 bg-ok/10 text-ok" : "border-atencao/40 bg-atencao/10 text-atencao"}>
      <span aria-hidden="true">{props.tom === "ok" ? "✓" : "!"}</span>{props.children}
    </Badge>
  );
}

const CORES_TIPO: Record<string, string> = { obr: "bg-tipo-1", esc: "bg-tipo-2", eme: "bg-tipo-3", fin: "bg-tipo-4", sem: "bg-muted-foreground" };

export function VisaoGeral() {
  const maior = areas[0].valor;
  return (
    <div class="space-y-8">
      <section aria-labelledby="regras">
        <h2 id="regras" class="mb-3 text-lg font-semibold">As regras de {ANO}</h2>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-3">
          <Indicador titulo="Meta fiscal" valor={moeda(meta.valor)} href={`${OB}/regra-fiscal`}
            estado={<Estado tom={meta.cumprida ? "ok" : "atencao"}>{meta.cumprida ? "Cumprida" : "Não cumprida"}</Estado>}
            legenda={`Piso: ${moeda(meta.piso)}. Fora da conta: ${moeda(meta.descontos)}.`} />
          <Indicador titulo="Limite de gastos" valor={pct(limite.uso)} href={ref.limite.url}
            estado={<Estado tom={limite.uso <= 1 ? "ok" : "atencao"}>{limite.uso <= 1 ? "Dentro do limite" : "Acima do limite"}</Estado>}
            visual={<Medidor valor={limite.uso} max={1.15} marca={1} />}
            legenda={`${moeda(limite.pago)} pagos de um limite de ${moeda(limite.teto)}.`} />
          <Indicador titulo="Mínimo da saúde" valor={`${num(ref.minimos.saude.percentual, 0)}%`} href={ref.minimos.url}
            estado={<Estado tom="ok">Cumprido</Estado>}
            visual={<Medidor valor={ref.minimos.saude.percentual} max={115} marca={100} />}
            legenda={`${moeda(ref.minimos.saude.aplicado)} aplicados. Mínimo: ${moeda(ref.minimos.saude.minimo)}.`} />
          <Indicador titulo="Mínimo da educação" valor={`${num(ref.minimos.educacao.percentual, 0)}%`} href={ref.minimos.url}
            estado={<Estado tom="ok">Cumprido</Estado>}
            visual={<Medidor valor={ref.minimos.educacao.percentual} max={115} marca={100} />}
            legenda={`${moeda(ref.minimos.educacao.aplicado)} aplicados. Mínimo: ${moeda(ref.minimos.educacao.minimo)}.`} />
          <Indicador titulo="Contas no TCU" valor="Aprovadas" href={ref.tcu.url}
            estado={<Estado tom="atencao">Com ressalvas</Estado>} legenda="Parecer prévio. O julgamento é do Congresso." />
          <Indicador titulo="Obras federais paradas" valor={num(ref.obras.paradas, 0)} href={ref.obras.url}
            visual={<Medidor valor={ref.obras.paradas} max={ref.obras.acompanhadas} />}
            legenda={`${pct(ref.obras.paradas / ref.obras.acompanhadas)} de ${num(ref.obras.acompanhadas, 0)} em ${ref.obras.quando} (imprensa).`} />
        </div>
      </section>

      <section aria-labelledby="ano">
        <h2 id="ano" class="mb-3 text-lg font-semibold">O ano em números</h2>
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Indicador titulo="Despesa paga" valor={moeda(despesa)} href="/gastos"
            legenda={`${sinal(despesaVariacao)} sobre ${ANO - 1}, já descontada a inflação. Sem a rolagem da dívida.`} />
          <Indicador titulo="Arrecadado" valor={moeda(receita.total)} href="/arrecadacao"
            legenda={`Sem contar empréstimos (${moeda(receita.divida)} de dívida nova). Não é a conta do déficit oficial.`} />
          <Indicador titulo="Resultado com juros" valor={`${num(resultado.nominal)}%`} href={`${OB}/contas`}
            legenda={`Do PIB. Sem os juros: ${num(resultado.primario)}%. Negativo é déficit.`} />
          <Indicador titulo="Dívida bruta" valor={`${num(bruta.ultimo)}%`} href={`${OB}/divida`}
            visual={<Medidor valor={bruta.ultimo} max={100} />}
            legenda={`Do PIB em ${bruta.mes.slice(5)}/${bruta.mes.slice(0, 4)}. Em 12/${ANO}: ${num(bruta.dezembro)}%.`} />
        </div>
      </section>

      <div class="grid gap-3 lg:grid-cols-5">
        <Bloco titulo="Para onde foi" nota={`Pago em ${ANO} por área, e variação sobre ${ANO - 1} já descontada a inflação.`} class="lg:col-span-3">
          <ul class="space-y-3">
            <For each={areas}>{(a) => (
              <li>
                <div class="flex items-baseline gap-3 text-sm">
                  <span class="min-w-0 flex-1 font-medium">{a.nome}</span>
                  <span class="font-semibold whitespace-nowrap tabular-nums">{moeda(a.valor)}</span>
                  <span class="w-12 text-right text-muted-foreground tabular-nums">{pct(a.valor / despesa, 0)}</span>
                  <span class="w-16 text-right text-xs text-muted-foreground tabular-nums">{a.variacao === null ? "" : sinal(a.variacao)}</span>
                </div>
                <div class="mt-1.5 h-2 rounded-full bg-muted" aria-hidden="true">
                  <div class="h-full min-w-1 rounded-full bg-serie" style={{ width: `${(a.valor / maior) * 100}%` }} />
                </div>
              </li>
            )}</For>
          </ul>
        </Bloco>

        <Bloco titulo="Quanto dá para escolher" nota="Do que foi pago, pelo tipo de despesa." class="h-fit lg:col-span-2">
          <div class="flex h-4 gap-0.5 overflow-hidden rounded-md" aria-hidden="true">
            <For each={porTipo}>{(t) => <div class={CORES_TIPO[t.cod]} style={{ width: `${(t.valor / despesa) * 100}%` }} />}</For>
          </div>
          <ul class="mt-4 space-y-3">
            <For each={porTipo}>{(t) => (
              <li class="flex items-center gap-2 text-sm">
                <span class={`size-3 shrink-0 rounded-sm ${CORES_TIPO[t.cod]}`} aria-hidden="true" />
                <span class="flex-1">{t.nome}</span>
                <span class="text-lg font-semibold tabular-nums">{pct(t.valor / despesa)}</span>
              </li>
            )}</For>
          </ul>
        </Bloco>
      </div>
    </div>
  );
}
