import { LETRAS } from "@/lib/contas";

/** A palavra ocupa toda a caixa: largura e altura esticam separadas. */
export default function Palavra(p: { t: string }) {
  const l = () => LETRAS[p.t]!;
  return (
    <svg class="palavra" viewBox={`0 0 ${l().w} ${l().h}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={l().d} />
    </svg>
  );
}
