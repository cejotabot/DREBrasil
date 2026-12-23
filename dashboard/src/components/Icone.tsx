/** Ícones de traço, um por tema. Só reforçam o nome escrito ao lado. */
const D: Record<string, string> = {
  foi: "M12 15V3m0 0 5 5m-5-5L7 8M4 21h16",
  veio: "M12 3v12m0 0 5-5m-5 5-5-5M4 21h16",
  cobrar: "M3 10v4h4l9 5V5l-9 5zM19.500 9.500a4 4 0 0 1 0 5M7 14l1.500 6h3",
  buscar: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-5-5",
  inss: "M6 3h12M6 21h12M7 3v4l5 5 5-5V3M7 21v-4l5-5 5 5v4",
  divida: "M19 5 5 19M7 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M17 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5",
  repasses: "M3 21h18M5 21V9l7-5 7 5v12M10 21v-5h4v5M9 12h.01M15 12h.01",
  saude: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  "bolsa-familia": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.900M16 3.100a4 4 0 0 1 0 7.800",
  emprestimos: "M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3",
  servidores: "M3 8h18v12H3zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18",
  bpc: "M12 20s-8-4.900-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 9c0 6.100-8 11-8 11z",
  educacao: "M22 10 12 5 2 10l10 5zM6 12v5c0 1.500 3 3 6 3s6-1.500 6-3v-5",
  trabalho: "M12 3v1M3 12a9 8 0 0 1 18 0zM12 12v7a2 2 0 0 0 4 0",
  defesa: "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z",
  resto: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  "imposto-de-renda": "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5",
  consumo: "M3 4h2l2.500 11h10l2-8H6M9 20h.01M17 20h.01",
  produtos: "M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8",
  rendimentos: "M3 17l6-6 4 4 8-8M15 7h6v6",
  lucro: "M4 20V11M10 20V4M16 20v-7M2 20h20",
  petroleo: "M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z",
  estatais: "M3 21V10l6 4v-4l6 4V5h6v16z",
};
export const Icone = (props: { nome: string; class?: string }) => (
  <svg viewBox="0 0 24 24" class={props.class ?? "size-5"} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={D[props.nome] ?? D.resto} /></svg>
);
