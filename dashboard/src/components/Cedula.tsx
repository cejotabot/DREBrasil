import { For, Show } from "solid-js";
import { deCem } from "@/lib/formato";

export interface Pedaco { id: string; nome: string; valor: number; tom?: "nota" | "clara" | "verde" }

/** Traçado de segurança de uma cédula: duas famílias de ondas que se cruzam. */
const ONDAS = Array.from({ length: 16 }, (_, k) => {
  const pontos = Array.from({ length: 101 }, (_, i) => {
    const x = i * 10, fase = (k / 16) * Math.PI * 2, abre = 34 + 26 * Math.sin((x / 1000) * Math.PI * 3);
    return `${x},${(100 + abre * Math.sin(x / 62 + fase) + 34 * Math.sin(x / 147 - fase)).toFixed(1)}`;
  });
  return `M${pontos.join("L")}`;
}).join("");

const TONS = { nota: "bg-nota text-white", clara: "bg-nota-clara text-nota-texto", verde: "bg-verde text-white" };

/**
 * A nota cortada: o dinheiro do ano como uma nota de R$ 100, um pedaço por destino, na proporção do valor.
 * Com `aoTocar`, cada pedaço abre o seu tema.
 */
export function Cedula(props: { pedacos: Pedaco[]; aoTocar?: (id: string) => void; baixa?: boolean; rotulos?: boolean; descricao: string }) {
  const total = () => props.pedacos.reduce((t, p) => t + p.valor, 0);
  const inicio = (i: number) => props.pedacos.slice(0, i).reduce((t, p) => t + p.valor, 0) / total();
  const parte = (p: Pedaco) => p.valor / total();
  return (
    <div class={`cedula flex w-full ${props.baixa ? "h-12" : "h-28 sm:h-32"}`} role={props.aoTocar ? "group" : "img"} aria-label={props.descricao}>
      <For each={props.pedacos}>{(p, i) => {
        const ultimo = () => i() === props.pedacos.length - 1;
        const conteudo = () => (
          <>
            {/* cada pedaço mostra a sua fatia do mesmo desenho, como papel cortado */}
            <svg viewBox="0 0 1000 200" preserveAspectRatio="none" class={`absolute inset-y-0 h-full ${props.rotulos === false ? "" : "[mask-image:linear-gradient(to_top,transparent_38%,black_75%)]"}`} aria-hidden="true"
              style={{ width: `${100 / parte(p)}%`, left: `${(-100 * inicio(i())) / parte(p)}%` }}>
              <path d={ONDAS} fill="none" stroke="currentColor" stroke-width="0.9" opacity="0.32" vector-effect="non-scaling-stroke" />
            </svg>
            <Show when={props.rotulos !== false}>
              <span class="relative flex h-full flex-col justify-end pb-2 pl-1.5 text-left leading-tight sm:p-3">
                <span class="numero text-xl font-bold sm:text-3xl">{deCem(parte(p))}</span>
                <span class="text-xs leading-tight font-medium tracking-tight sm:text-sm sm:tracking-normal">{p.nome}</span>
              </span>
            </Show>
          </>
        );
        const classe = () => `relative overflow-hidden rounded-[5px] ${TONS[p.tom ?? "nota"]} ${ultimo() ? (props.baixa ? "" : "translate-y-2") : "me-1"}`;
        return (
          <Show when={props.aoTocar && p.id !== ""} fallback={<div class={classe()} style={{ flex: `${p.valor} 1 0` }}>{conteudo()}</div>}>
            <button type="button" class={`${classe()} outline-offset-2 outline-ring hover:brightness-110 focus-visible:outline-3`} style={{ flex: `${p.valor} 1 0` }} onClick={() => props.aoTocar!(p.id)} aria-label={`${p.nome}: ${deCem(parte(p))} de cada R$ 100. Abrir`}>{conteudo()}</button>
          </Show>
        );
      }}</For>
    </div>
  );
}
