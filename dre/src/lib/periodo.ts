import { createSignal, onMount } from "solid-js";
import { periodos } from "./dre";

/** O período escolhido. Fica no endereço (?ano=2024), para o link abrir igual para outra pessoa. */
export function usarPeriodo() {
  const [id, setId] = createSignal("2025");
  const links = () => document.querySelectorAll<HTMLAnchorElement>("a[data-periodo]").forEach((a) => { const u = new URL(a.href); u.search = id() === "2025" ? "" : `?ano=${id()}`; a.href = u.href; });
  onMount(() => { const q = new URLSearchParams(location.search).get("ano"); if (q && periodos.some((p) => p.id === q)) { setId(q); links(); } });
  const escolher = (v: string) => { setId(v); history.replaceState(null, "", `${location.pathname}${v === "2025" ? "" : `?ano=${v}`}${location.hash}`); links(); };
  return { periodo: () => periodos.find((p) => p.id === id())!, escolher };
}
