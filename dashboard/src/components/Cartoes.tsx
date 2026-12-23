import { type JSX, Show } from "solid-js";
import { Medidor } from "@/components/Medidor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/** Um indicador: título curto, um número grande, um visual, uma linha. Com `href`, o cartão leva ao detalhe. */
export function Indicador(props: { titulo: string; valor: string; href?: string; estado?: JSX.Element; visual?: JSX.Element; barra?: { valor: number; max: number; marca?: number }; legenda: string; children?: JSX.Element }) {
  const cartao = () => (
    <Card class="h-full gap-3 py-4 transition-colors group-hover:border-foreground/30">
      <CardHeader class="gap-2 px-4">
        <CardTitle class="text-sm font-medium text-muted-foreground">{props.titulo}</CardTitle>
        <div class="text-2xl font-semibold tracking-tight whitespace-nowrap sm:text-4xl">{props.valor}</div>
        {props.estado}
      </CardHeader>
      <CardContent class="mt-auto space-y-2 px-4">
        {props.children}
        {props.visual}
        {props.barra && <Medidor {...props.barra} />}
        <p class="text-xs text-muted-foreground">{props.legenda}</p>
      </CardContent>
    </Card>
  );
  return (
    <Show when={props.href} fallback={cartao()}>
      <a href={props.href} target={props.href!.startsWith("http") ? "_blank" : undefined} rel="noopener"
        class="group block rounded-xl outline-ring focus-visible:outline-2">{cartao()}</a>
    </Show>
  );
}

export function Bloco(props: { titulo: string; nota?: string; class?: string; children: JSX.Element }) {
  return (
    <Card class={`min-w-0 gap-4 py-5 ${props.class ?? ""}`}>
      <CardHeader class="px-4 sm:px-5">
        <CardTitle class="text-base font-semibold">{props.titulo}</CardTitle>
        {props.nota && <p class="text-xs text-muted-foreground">{props.nota}</p>}
      </CardHeader>
      <CardContent class="px-4 sm:px-5">{props.children}</CardContent>
    </Card>
  );
}
