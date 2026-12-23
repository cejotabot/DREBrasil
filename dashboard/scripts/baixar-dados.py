"""Baixa para public/data/ os JSON publicados pelo Orçamento Brasileiro, nos mesmos caminhos do site."""
import pathlib, urllib.request

BASE = "https://orcamentobrasileiro.com.br/data/"
ARQUIVOS = ["explorer/anos.json", "explorer/2025.json", "explorer/2024.json", *[f"explorer/{a}.json" for a in range(2014, 2024)], "federal/contas.json",
            "federal/fluxo-2025.json", "federal/regra-fiscal.json", "federal/divida.json", "receitas/uniao.json"]
DESTINO = pathlib.Path(__file__).resolve().parent.parent / "public" / "data"

for nome in ARQUIVOS:
    caminho = DESTINO / nome
    caminho.parent.mkdir(parents=True, exist_ok=True)
    pedido = urllib.request.Request(BASE + nome, headers={"User-Agent": "painel-dados"})
    with urllib.request.urlopen(pedido, timeout=60) as resposta:
        caminho.write_bytes(resposta.read())
    print(nome, caminho.stat().st_size)
