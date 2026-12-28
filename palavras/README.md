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

## Parte social (ainda sem servidor)

Só aparece com `?exemplo` no endereço, e com **pessoas e votos inventados**: `/jogo/?exemplo`, `/todos/?exemplo`,
`?exemplo=pouca` (menos de 100 propostas) e `?exemplo=fecha` (a conta da maioria fecha).

- `src/lib/maioria.ts`: as regras (maioria, aprovação, sorteio). Teste: `npm run regras`.
- `src/lib/social.ts`: as funções que o servidor vai atender. Hoje respondem com o exemplo.

## Os três jogos (`/jogos/`)

Página para apresentar os jogos a alguém e pedir opinião pelo WhatsApp. Fica fora dos buscadores.

## As três apresentações (`/apresentacoes/`)

O mesmo formato, com as palavras, o rio e a DRE.

## Qual das duas? (`/cidade/`)

Duas cidades reais, uma área por vez: a pessoa vê o preço, escolhe, e só então vê o resultado. São 5 perguntas.

- `src/lib/regras-duas.ts`: escolhe os pares e soma os acertos. Não força pares surpreendentes.
- `src/lib/duas.ts`: as perguntas, o que cada uma ensina, o convite e a imagem.

## Monte sua cidade, o modo difícil (`/cidade/dificil/`)

A pessoa junta áreas de cidades reais, com R$ 3.500 por morador. Cada área vale de 0 a 100 pontos, e ganha de cada uma das 5 rivais que somar menos.

- `npm run cidades`: baixa os números de novo (334 cidades com mais de 100 mil moradores) do projeto Orçamento Brasileiro.
- `src/lib/regras-cidade.ts`: pontos, sorteio, rivais e leitura do link. `npm run regras` testa e confere a dificuldade.
- O desafio do dia usa a data de Brasília como semente. Atualizar os dados muda os sorteios e os links antigos.
