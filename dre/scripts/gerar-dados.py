"""Gera src/dados/rtn.json com a planilha oficial do Resultado do Tesouro Nacional.

Uso: python3 scripts/gerar-dados.py caminho/seriehistorica.xlsx
Fonte: https://www.tesourotransparente.gov.br/ckan/dataset/resultado-do-tesouro-nacional (ODbL)
Tabelas: 2.2 (anual), 1.2 (mensal) e 1.2-A (mensal, corrigida pelo IPCA). Valores em R$ milhões.
"""
import json, pathlib, sys
RAIZ = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "prototype"))
sys.dont_write_bytecode = True
import xlsx

# linha da DRE: (linhas oficiais do total, sinal, [(nome, linhas oficiais)]). O que faltar para o total vira "Demais".
LINHAS = {
    "receita": ([6], 1, [
        ("Imposto de Renda", [15]), ("Contribuição para o INSS", [31]), ("Cofins e PIS", [24, 25]), ("Contribuição sobre o lucro (CSLL)", [26]),
        ("IPI, importação e IOF", [8, 9, 23]), ("Petróleo e recursos naturais", [47]), ("Lucro das estatais", [36]), ("Salário-educação", [49])]),
    "repasses": ([53], -1, [
        ("Fundos de estados e municípios (FPE e FPM)", [54]), ("Petróleo e recursos naturais", [59]), ("Salário-educação", [58]), ("Fundos do Norte, Nordeste e Centro-Oeste", [55])]),
    "liquida": ([62], 1, []),
    "inss": ([64], -1, [("Trabalhadores urbanos", [65]), ("Trabalhadores rurais", [67])]),
    "social": ([72, 79, 141, 153], -1, [
        ("Bolsa Família", [141]), ("BPC, para idosos e pessoas com deficiência", [79]), ("Seguro-desemprego", [74]), ("Abono salarial", [73]), ("Outras ações de assistência social", [153])]),
    "pessoal": ([69, 140], -1, [("Salários, aposentadorias e pensões", [69]), ("Benefícios, como vale-alimentação e plano de saúde", [140])]),
    "saude": ([142, 146], -1, [("Gastos obrigatórios do SUS", [142]), ("Gastos que o governo pode ajustar", [146])]),
    "educacao": ([85, 129, 143, 147], -1, [
        ("Fundeb (educação básica)", [85]), ("Gastos que o governo pode ajustar", [147]), ("Gastos obrigatórios, como a merenda", [143]), ("Financiamento estudantil (Fies)", [129])]),
    "outras": (None, -1, [
        ("Dívidas perdidas na Justiça (precatórios)", [89]), ("Subsídios e crédito rural", [90]), ("Justiça, Congresso e Ministério Público (sem salários)", [87]),
        ("Estradas e transporte", [149]), ("Defesa", [148]), ("Ciência e tecnologia", [151]), ("Administração do governo", [150]), ("Segurança pública", [152]),
        ("Gastos de emergência", [82]), ("Apoio extra a estados e municípios", [77, 88]), ("Eleições", [130])]),
    "primario": ([155], 1, []),
    "juros": ([163], 1, []),
    "ajustes": ([156, 161], 1, []),
    "resultado": ([164], 1, []),
}
DESPESAS = ["inss", "social", "pessoal", "saude", "educacao", "outras"]
CONFERE = {6: "RECEITA TOTAL", 15: "Imposto sobre a Renda", 31: "RGPS", 36: "Dividendos", 47: "Recursos Naturais", 53: "TRANSF", 62: "RECEITA LÍQUIDA", 63: "DESPESA TOTAL",
           64: "Previdenciários", 69: "Pessoal", 72: "Abono e Seguro", 79: "Prestação Continuada", 82: "Extraordinários", 85: "FUNDEB", 87: "Judiciário", 89: "Precatórios",
           90: "Subsídios", 129: "FIES", 130: "Campanha", 140: "servidores", 141: "Bolsa Família", 142: "Saúde", 143: "Educação", 146: "Saúde", 147: "Educação", 148: "Defesa",
           149: "Transporte", 150: "Administração", 151: "Ciência", 152: "Segurança", 153: "Assistência", 155: "PRIMÁRIO", 156: "AJUSTES", 161: "DISCREP", 163: "JUROS", 164: "NOMINAL"}


def conta(tabela, colunas):
    def soma(ns):
        return sum(float(tabela[n].get(c) or 0) for n in ns for c in colunas)
    out = {}
    for k, (total, sinal, itens) in LINHAS.items():
        v = soma(total) if total else soma([63]) - sum(-out[d][0] for d in DESPESAS if d in out)
        partes = [[nome, soma(ns)] for nome, ns in itens]
        resto = v - sum(p[1] for p in partes)
        if itens and abs(resto) > 1:
            partes.append(["Demais", resto])
        out[k] = [sinal * v, partes]
    r = {k: v[0] for k, v in out.items()}
    assert abs(r["receita"] + r["repasses"] - r["liquida"]) < 1
    assert abs(r["liquida"] + sum(r[d] for d in DESPESAS) - r["primario"]) < 1
    assert abs(r["primario"] + r["ajustes"] + r["juros"] - r["resultado"]) < 1
    return out


def main(caminho):
    _, linhas = xlsx.book(caminho)
    anual, mensal, real = (dict(linhas(t)) for t in ("2.2", "1.2", "1.2-A"))
    for n, texto in CONFERE.items():
        for t in (anual, mensal, real):
            assert texto.lower() in t[n]["A"].lower(), f"a linha {n} mudou: {t[n]['A']}"
    base = RAIZ / "dashboard/public/data"
    ipca = json.loads((base / "explorer/anos.json").read_text())["ipca"]["fatores"]
    div = json.loads((base / "federal/divida.json").read_text())

    col = {int(v[:4]): c for c, v in anual[5].items() if c != "A"}
    contas = {a: conta(anual, [col[a]]) for a in range(2014, 2026)}

    def periodo(id, rotulo, atual, antes, inflacao, contra, mes):
        # variação já sem a inflação; None quando muda de sinal ou não havia valor
        var = lambda x, y: round(x / (y * inflacao) - 1, 4) if x * y > 0 and abs(y) >= 100 else None
        ls = {}
        for k, (v, itens) in atual.items():
            velhos = dict(map(tuple, antes[k][1]))
            ls[k] = {"v": round(v, 1), "var": var(v, antes[k][0]),
                     "itens": sorted(([n, round(i, 1), var(i, velhos.get(n, 0))] for n, i in itens if abs(i) >= 50), key=lambda i: (i[0] == "Demais", -i[1]))}
        d = lambda m: div["dpf"][div["meses"].index(m)] if m in div["meses"] else None
        return {"id": id, "rotulo": rotulo, "contra": contra, "linhas": ls, "divida": {"mes": mes, "v": round(d(mes) * 1000, 1)}}

    ps = [periodo(str(a), str(a), contas[a], contas[a - 1], ipca[str(a - 1)] / ipca[str(a)], str(a - 1), f"{a}-12") for a in range(2015, 2026)]

    # 2026 até o último mês publicado, contra os mesmos meses de 2025. Série do Excel: 46023 = 1/1/2026, 45658 = 1/1/2025
    def meses(t, ini, n):
        return [c for c, v in t[5].items() if c != "A" and ini <= float(v) < ini + 365][:n]
    # só entram os meses que já têm os juros publicados (saem depois do resto)
    n = sum(1 for c in meses(mensal, 46023, 12) if mensal[163].get(c))
    assert n == 9, "mudou o último mês: ajuste os rótulos"
    atual, antes = conta(mensal, meses(mensal, 46023, n)), conta(mensal, meses(mensal, 45658, n))
    ra, rb = conta(real, meses(real, 46023, n)), conta(real, meses(real, 45658, n))
    p = periodo("2026", "2026 até setembro", atual, antes, 1, "janeiro a setembro de 2025", "2026-09")
    pr = periodo("x", "", ra, rb, 1, "", "2026-09")
    for k, l in p["linhas"].items():
        l["var"] = pr["linhas"][k]["var"]
        vs = {i[0]: i[2] for i in pr["linhas"][k]["itens"]}
        for i in l["itens"]:
            i[2] = vs.get(i[0])
    ps.append(p)

    historia = {k: [round(contas[a][k][0] * ipca[str(a)], 1) for a in range(2014, 2026)] for k in LINHAS}
    destino = pathlib.Path(__file__).resolve().parents[1] / "src/dados/rtn.json"
    destino.write_text(json.dumps({"anos": list(range(2014, 2026)), "historia": historia, "periodos": ps}, ensure_ascii=False, separators=(",", ":")) + "\n")
    for q in ps[-2:]:
        print(q["rotulo"], q["divida"], {k: (l["v"], l["var"]) for k, l in q["linhas"].items()})
        print({k: l["itens"] for k, l in q["linhas"].items()})


main(sys.argv[1])
