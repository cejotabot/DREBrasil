# Prototype (throwaway)

Open `index.html` in a browser. No server or build step needed.

To regenerate `data.js`: `python3 build_data.py path/to/seriehistorica.xlsx`

## Data sources

- `data.js` is derived from the Tesouro Nacional series [Resultado do Tesouro Nacional](https://www.tesourotransparente.gov.br/ckan/dataset/resultado-do-tesouro-nacional) (file up to October 2026). That data is under the **ODbL**, not this repository's MIT-0 license.
- The cash-flow, DRE and balance sheet figures are typed by hand into `index.html` from the [Balanço Geral da União 2025](https://www.tesourotransparente.gov.br/publicacoes/balanco-geral-da-uniao-bgu-anual/2025/114). Some lines are grouped under simpler names.

## Font

`assets/fonts/` holds Figtree, under the SIL Open Font License, not MIT-0.

The dashboard in `painel/` uses Archivo (`assets/fonts/archivo-latin.woff2`), by Omnibus-Type, under the SIL Open Font License 1.1.
