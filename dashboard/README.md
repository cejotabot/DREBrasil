# Painel (protótipo)

Astro + Solid 1 + componentes do shadcn-solid + Tailwind: a mesma base do Orçamento Brasileiro, mais o Tailwind.

```bash
npm install
npm run dados    # baixa os JSON publicados pelo Orçamento Brasileiro para public/data/
npm run dev
```

Números que não estão nesses arquivos ficam em `src/dados/referencia.json`, com a fonte.
Os componentes em `src/components/ui/` vêm do shadcn-solid (licença MIT, no mesmo diretório).
