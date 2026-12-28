# Palavras do governo

As contas do governo federal em 2025 em palavras gigantes: quanto mais alta a palavra, mais dinheiro. Em `/jogo/`, a pessoa corta gastos ou aumenta a arrecadação para tentar fechar a conta.

- `npm run dev` abre o site; `npm run build` gera `dist/`.
- `node scripts/gerar-dados.mjs` refaz `src/dados/contas.json` a partir de `../dre/src/dados/rtn.json` (Resultado do Tesouro Nacional) e desenha as letras com a fonte Anybody (licença OFL). O script para se a soma não bater com a do Tesouro.
- As cores fogem de propósito das que lembram partidos: rosa é o que sai, verde-água é o que entra.
- O jogo é uma conta simples: não calcula o efeito de cada corte na economia.
- `/rio/` mostra a mesma conta como um rio que sai de uma represa: peça de divulgação que leva para o jogo. A largura da água é o dinheiro (`src/lib/rio.ts`). A ordem é nossa, com os juros por último.
- `python3 scripts/gerar-imagens.py` fotografa `dist/` e refaz o cartaz `public/rio-do-dinheiro.jpg` e as prévias de link. Rode depois de `npm run build` e gere o site de novo em seguida.
- Ao mudar de endereço, troque `SITE` em `src/lib/contas.ts`: as prévias de link dependem dele.
- O desafio não usa servidor: as propostas (até 6) e os nomes vão no próprio link, `?p=70-60-...~Ana&p=...`. A ordem dos números está em `src/lib/desafio.ts` e não pode mudar. O nome passa por um filtro, porque chega pelo endereço.
- `npm run site` gera o site completo, com a DRE (`../dre`) dentro de `/dre/`. É esse `dist/` que se publica.
