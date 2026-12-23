"""Generate data.js from the Treasury's RTN historical spreadsheet.

Usage: python3 build_data.py path/to/seriehistorica.xlsx
Source: https://www.tesourotransparente.gov.br/ckan/dataset/resultado-do-tesouro-nacional (ODbL)
"""
import json
import pathlib
import sys

import xlsx

# Row numbers in tabs 1.1 (monthly), 2.1 (annual) and 2.1-A (% of GDP).
ROWS = {
    "receita": 6, "rfb": 7, "incentivos": 18, "rgps": 19, "naoRfb": 20,
    "transferencias": 29, "liquida": 38, "despesa": 39, "beneficios": 40,
    "pessoal": 41, "outrasObrig": 42, "executivo": 63,
    "primario": 66, "primarioAbaixo": 73, "juros": 74, "nominal": 75,
}
CHECK = {6: "RECEITA TOTAL", 29: "TRANSF", 39: "DESPESA TOTAL", 66: "PRIM", 75: "NOMINAL"}
GROUPS = {
    "rfb": range(8, 18), "naoRfb": range(21, 29), "transferencias": [30, 31, 34, 35, 36, 37],
    "outrasObrig": range(43, 63), "executivo": [64, 65],
}
NAMES = {
    8: "Imposto de importação", 9: "IPI (produtos industrializados)", 10: "Imposto de renda",
    11: "IOF (operações financeiras)", 12: "Cofins", 13: "PIS/Pasep", 14: "CSLL (lucro das empresas)",
    15: "CPMF", 16: "Cide-Combustíveis", 17: "Outros tributos federais",
    21: "Concessões e permissões", 22: "Dividendos de estatais", 23: "Previdência dos servidores",
    24: "Petróleo, minérios e outros recursos naturais", 25: "Receitas próprias de órgãos",
    26: "Salário-educação", 27: "Complemento do FGTS", 28: "Outras receitas",
    30: "Fundos de estados e municípios (FPE, FPM)", 31: "Fundos regionais", 34: "Salário-educação",
    35: "Petróleo, minérios e outros recursos naturais", 36: "Cide-Combustíveis", 37: "Outras",
    43: "Abono salarial e seguro-desemprego", 44: "Anistiados", 45: "Apoio a estados e municípios",
    46: "Indenizações e benefícios especiais", 47: "BPC (idosos e pessoas com deficiência pobres)",
    48: "Complemento do FGTS", 49: "Créditos extraordinários", 50: "Compensação à Previdência",
    51: "Fabricação de dinheiro", 52: "Fundeb (educação básica)", 53: "Fundo do Distrito Federal",
    54: "Justiça, Congresso, Ministério Público e Defensoria", 55: "Compensação a estados (Lei Kandir)",
    56: "Sentenças judiciais e precatórios", 57: "Subsídios e subvenções", 58: "Repasses à ANA",
    59: "Multas da ANEEL", 60: "Financiamento estudantil (Fies)", 61: "Campanhas eleitorais",
    62: "Outras obrigatórias",
    64: "Obrigatórias com controle de fluxo (inclui programas sociais e saúde)",
    65: "Discricionárias (o governo pode escolher)",
}


def number(row, col):
    return float(row.get(col) or 0)


def year_data(sheet, cols):
    def total(n):
        return round(sum(number(sheet[n], c) for c in cols), 1)

    out = {key: total(n) for key, n in ROWS.items()}
    out["itens"] = {
        group: [[NAMES[n], total(n)] for n in rows if abs(total(n)) >= 1]
        for group, rows in GROUPS.items()
    }
    return out


def main(path):
    _, rows = xlsx.book(path)
    annual, share, monthly = (dict(rows(s)) for s in ("2.1", "2.1-A", "1.1"))
    for n, text in CHECK.items():
        for sheet in (annual, share, monthly):
            assert text in sheet[n]["A"], f"row {n} moved: {sheet[n]['A']}"

    years = {}
    for col, label in annual[5].items():
        if col != "A" and int(label[:4]) >= 2016:
            years[label[:4]] = year_data(annual, [col])

    # Excel serial 46023 is 2026-01-01.
    cols_2026 = [c for c, v in monthly[5].items() if c != "A" and int(float(v)) >= 46023]
    assert len(cols_2026) == 10, "expected January to October 2026; update the label below"
    years["2026 (jan–out)"] = year_data(monthly, cols_2026)

    trend = [
        [int(label[:4]), round(number(share[6], c) * 100, 2), round(number(share[39], c) * 100, 2)]
        for c, label in share[5].items() if c != "A"
    ]

    for name, y in years.items():
        assert abs(y["receita"] - y["transferencias"] - y["liquida"]) < 1, name
        assert abs(y["liquida"] - y["despesa"] - y["primario"]) < 1, name

    data = {"anos": years, "tendencia": trend}
    out = pathlib.Path(__file__).with_name("data.js")
    out.write_text("window.RTN = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    for name in ("2025", "2026 (jan–out)"):
        print(name, {k: years[name][k] for k in ROWS})
    print("trend", trend[0], trend[-1])


if __name__ == "__main__":
    main(sys.argv[1])
