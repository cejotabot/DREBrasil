# DRE do governo (protótipo)

As contas do governo federal no formato de uma DRE. Astro + Solid + Tailwind.

    npm install && npm run dev

Para refazer os dados: `python3 scripts/gerar-dados.py seriehistorica.xlsx`. O script usa também `../dashboard/public/data` (IPCA e dívida; ver `dashboard/scripts/baixar-dados.py`) e confere se cada subtotal fecha com o do Tesouro.

`src/dados/rtn.json` deriva do [Resultado do Tesouro Nacional](https://www.tesourotransparente.gov.br/ckan/dataset/resultado-do-tesouro-nacional), sob a licença **ODbL**, e não sob a licença deste repositório.

A apresentação foi inspirada no [Sure](https://sure.am). Nenhum código ou imagem deles foi usado.
