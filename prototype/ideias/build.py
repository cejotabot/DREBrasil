"""Usage: python3 build.py path/to/seriehistorica.xlsx  ->  dados.js (2025, central government)."""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
sys.dont_write_bytecode = True
import xlsx

POPULACAO = 213_421_037  # IBGE, table 6579, resident population estimate, 2025

def main(path):
    _, rows = xlsx.book(path)
    annual, paid = dict(rows("2.1")), dict(rows("2.5"))
    year = [c for c, v in annual[5].items() if v.startswith("2025")][0]
    col = [c for c, v in paid[5].items() if v.startswith("2025")][0]

    def a(n):
        return float(annual[n].get(year, 0))

    def p(label):
        hit = [r for r in paid.values() if " ".join(r.get("A", "").split()).startswith(label + " ")]
        assert len(hit) == 1, label
        return float(hit[0].get(col, 0))

    spent = p("2. DESPESA")
    places = [
        ["inss", "Aposentadorias e pensões do INSS", "", p("2.1")],
        ["serv", "Servidores federais", "salários e aposentadorias", p("2.2")],
        ["saude", "Saúde", "sem salários de servidores", p("2.4.1.3") + p("2.4.2.1")],
        ["bolsa", "Bolsa Família", "", p("2.4.1.2")],
        ["bpc", "BPC", "idosos e pessoas com deficiência de baixa renda", p("2.3.5")],
        ["educ", "Educação", "inclui Fundeb, sem salários", p("2.4.1.4") + p("2.4.2.2") + p("2.3.10")],
        ["abono", "Abono e seguro-desemprego", "", p("2.3.1")],
        ["justica", "Decisões judiciais", "precatórios e sentenças, fora INSS e servidores", p("2.3.14")],
    ]
    places.append(["outros", "Todo o resto", "defesa, transporte, subsídios, Congresso, Justiça e outros", spent - sum(x[3] for x in places)])
    transfers, interest = a(29), -a(74)
    places.append(["juros", "Juros da dívida", "incluem juros ainda não pagos", interest])
    places.append(["estados", "Repasses a estados e municípios", "", transfers])

    taxes, other = a(7) + a(19), a(6) - a(7) - a(19)
    total = sum(x[3] for x in places)
    data = {
        "populacao": POPULACAO,
        "fontes": [["Impostos e contribuições", taxes], ["Outras receitas", other], ["Dívida (empréstimo)", total - taxes - other]],
        "destinos": sorted(places, key=lambda x: -x[3]),
        "faltaOficial": -a(75),
    }
    assert abs(data["fontes"][2][1] - data["faltaOficial"]) < 5000  # measurement adjustment, R$ millions
    pathlib.Path(__file__).with_name("dados.js").write_text("window.D = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    for x in data["destinos"]:
        print(f"{x[1]:35} {x[3]/1000:8.1f} bi  R$ {x[3]*1e6/POPULACAO:8.0f}/pessoa")
    print("total", round(total / 1000, 1), [(n, round(v / 1000, 1)) for n, v in data["fontes"]])

main(sys.argv[1])
