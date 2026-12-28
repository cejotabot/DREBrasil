"""Baixa os números por cidade publicados pelo projeto Orçamento Brasileiro (dados oficiais; fontes em src/lib/cidades.ts)
e escreve src/dados/cidades.json. Uso: python3 scripts/gerar-cidades.py"""
import json, pathlib, urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE = "https://orcamentobrasileiro.com.br"
SAIDA = pathlib.Path(__file__).parent.parent / "src/dados/cidades.json"
MINIMO = 100_000
# área: função do gasto na classificação oficial
FUNCAO = {"educacao": "12", "saude": "10", "seguranca": "06", "agua": "17", "contas": "04"}


def baixa(caminho):
    req = urllib.request.Request(BASE + caminho, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


ufs = "ac al am ap ba ce es go ma mg ms mt pa pb pe pi pr rj rn ro rr rs sc se sp to".split()
with ThreadPoolExecutor(6) as ex:
    lista, sit, areas, *resto = ex.map(baixa, ["/cidades/lista.json", "/data/mapa/situacao.json", "/data/mapa/areas/2025.json",
                                              *[f"/data/mapa/anos/{a}.json" for a in (2023, 2024, 2025)], *[f"/dados/comparar/{u}.json" for u in ufs]])
anos, comp = resto[:3], {k: v for d in resto[3:] for k, v in d["entes"].items()}

cidades, fora = [], []
for nome, uf, caminho, pop, ibge in lista:
    k = str(ibge)
    if pop < MINIMO or uf == "DF":
        continue
    gasto, tres = areas["mun"].get(k, {}), [a["mun"].get(k) for a in anos]
    ideb = (comp.get(k, {}).get("ideb") or [None])[0]
    medida = {
        "educacao": ideb,
        "saude": sit["mort"]["mun"].get(k),
        "seguranca": sit["hom"]["mun"].get(k),
        "agua": None if sit["agua"]["mun"].get(k) is None else round((sit["agua"]["mun"][k] + sit["esgoto"]["mun"][k]) * 50, 1),
        # De cada R$ 100 que entraram em três anos, quanto sobrou.
        "contas": round((1 - sum(t[1] for t in tres) / sum(t[6] for t in tres)) * 100, 1) if all(t and t[1] and t[6] for t in tres) else None,
    }
    preco = {a: round(gasto.get(f, 0) / pop) for a, f in FUNCAO.items()}
    if None in medida.values() or min(preco["educacao"], preco["saude"], preco["contas"]) <= 0:
        fora.append(f"{nome} ({uf}): " + ", ".join([a for a, v in medida.items() if v is None] or ["gasto não declarado"]))
        continue
    cidades.append({"id": ibge, "n": nome, "uf": uf, "u": caminho, "p": pop, "m": list(medida.values()), "r": list(preco.values())})

cidades.sort(key=lambda c: c["id"])
SAIDA.write_text(json.dumps(cidades, ensure_ascii=False, separators=(",", ":")))
print(len(cidades), "cidades;", len(fora), "de fora:", "; ".join(fora))
