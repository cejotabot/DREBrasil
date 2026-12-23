/** Barra de uma razão contra um limite; `marca` é o ponto a alcançar. Sempre acompanha o número escrito. */
export function Medidor(props: { valor: number; max: number; marca?: number }) {
  return (
    <div class="relative h-2 rounded-full bg-muted" aria-hidden="true">
      <div class="h-full rounded-full bg-serie" style={{ width: `${Math.min(100, (props.valor / props.max) * 100)}%` }} />
      {props.marca !== undefined && (
        <div class="absolute -top-1 h-4 w-0.5 -translate-x-1/2 bg-foreground" style={{ left: `${(props.marca / props.max) * 100}%` }} />
      )}
    </div>
  );
}
