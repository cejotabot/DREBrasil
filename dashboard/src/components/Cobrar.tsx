import { createSignal } from "solid-js";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogPortal, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const botao = "inline-flex min-h-11 items-center justify-center rounded-md border px-4 text-sm font-medium whitespace-nowrap hover:bg-accent";

/** Monta a pergunta pronta para o cidadão copiar e enviar pelo Fala.BR. Nada é enviado por aqui. */
export function Cobrar(props: { assunto: string; pergunta: string }) {
  const [texto, setTexto] = createSignal(props.pergunta);
  const [aviso, setAviso] = createSignal("");
  let campo: HTMLTextAreaElement | undefined;
  const copiar = async () => {
    try { await navigator.clipboard.writeText(texto()); setAviso("Texto copiado."); }
    catch {
      // Sem https (ex.: aberto pelo IP da rede), a API de copiar não existe.
      campo?.select();
      setAviso(document.execCommand("copy") ? "Texto copiado." : "Não consegui copiar. Selecione o texto e copie.");
    }
  };
  return (
    <Dialog onOpenChange={() => setAviso("")}>
      <DialogTrigger class={`${botao} border-transparent bg-cobrar font-semibold text-[#0e2138] hover:bg-cobrar/85`} aria-label={`Cobrar: ${props.assunto}`}>Cobrar</DialogTrigger>
      <DialogPortal>
        <DialogContent class="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle class="pr-6 leading-snug">Cobrar: {props.assunto}</DialogTitle>
            <DialogDescription>Revise o texto, copie e envie como pedido de acesso à informação. O órgão tem 20 dias para responder, prorrogáveis por mais 10.</DialogDescription>
          </DialogHeader>
          <textarea ref={campo} class="h-56 w-full rounded-md border bg-card p-3 text-sm" aria-label="Texto do pedido" value={texto()} onInput={(e) => setTexto(e.currentTarget.value)} />
          <div class="flex flex-wrap gap-2">
            <button type="button" class={botao} onClick={copiar}>Copiar texto</button>
            <a class={botao} href="https://falabr.cgu.gov.br/" target="_blank" rel="noopener">Abrir o Fala.BR ↗</a>
          </div>
          <p class="min-h-5 text-sm text-muted-foreground" role="status">{aviso()}</p>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
