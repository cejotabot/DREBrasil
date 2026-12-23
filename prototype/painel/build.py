"""Usage: python3 build.py rtn.xlsx rreo_anexo02.json divida.json  ->  dados.js"""
import json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
sys.dont_write_bytecode = True
import xlsx

def main(rtn, rreo, debt):
    _, rows = xlsx.book(rtn)
    annual, monthly = dict(rows("2.1")), dict(rows("1.1"))

    def year(n, y):
        col = next(c for c, v in annual[5].items() if v.startswith(str(y)))
        return float(annual[n].get(col, 0))

    def cumulative(y, first_serial):
        cols = [c for c, v in monthly[5].items() if c != "A" and first_serial <= float(v) < first_serial + 365]
        total, out = 0, []
        for c in cols:
            total += float(monthly[66].get(c, 0))
            out.append(round(total / 1000, 1))
        return out

    items = json.load(open(rreo))["items"]

    def value(area, column):
        hit = [i["valor"] for i in items if i["conta"] == area and i["coluna"].startswith(column)
               and i.get("rotulo") == "Total das Despesas Exceto Intra-Orçamentárias"]
        assert len(hit) == 1, (area, column, len(hit))
        return round(hit[0] / 1e9, 1)


    paid = dict(rows("2.5"))
    FUNCOES = ["Legislativa","Judiciária","Essencial à Justiça","Administração","Defesa Nacional","Segurança Pública","Relações Exteriores","Assistência Social","Previdência Social","Saúde","Trabalho","Educação","Cultura","Direitos da Cidadania","Urbanismo","Habitação","Saneamento","Gestão Ambiental","Ciência e Tecnologia","Agricultura","Organização Agrária","Indústria","Comércio e Serviços","Comunicações","Energia","Transporte","Desporto e Lazer","Encargos Especiais"]

    def paid_value(label, y):
        col = next(c for c, v in paid[5].items() if v.startswith(str(y)))
        hit = [r for r in paid.values() if " ".join(r.get("A", "").split()).startswith(label + " ")]
        assert len(hit) == 1, label
        assert col in hit[0], f"no {y} value for {label}"
        return float(hit[0][col])

    def both(f):
        return [round(f(2025) / 1000, 2), round(f(2024) / 1000, 2)]

    def p(*labels):
        return both(lambda y: sum(paid_value(l, y) for l in labels))

    def r(n):
        return both(lambda y: year(n, y))

    def group(name, why, items):
        return {"nome": name, "por": why, "itens": [i for i in items if any(abs(v) >= 0.05 for v in i[1])],
                "v": [round(sum(i[1][k] for i in items), 2) for k in (0, 1)]}

    origem = [
        group("Tributos federais", "Impostos e contribuições que a Receita Federal cobra de pessoas e empresas.",
              [[name, r(n), why] for n, name, why in [
                  (10, "Imposto de Renda", "Incide sobre salários, rendimentos de investimentos e lucros."), (12, "Cofins", "Contribuição sobre o faturamento das empresas, destinada à seguridade social."),
                  (14, "CSLL", "Contribuição sobre o lucro das empresas."), (13, "PIS/Pasep", "Contribuição que financia o seguro-desemprego e o abono salarial."),
                  (8, "Imposto de Importação", "Incide sobre produtos comprados no exterior."), (9, "IPI", "Incide sobre produtos industrializados."),
                  (11, "IOF", "Incide sobre operações de crédito, câmbio e seguros."), (16, "Cide-Combustíveis", "Contribuição sobre a venda e a importação de combustíveis."),
                  (17, "Outros tributos", "Demais valores arrecadados pela Receita Federal."), (18, "Incentivos fiscais", "Ajuste contábil que reduz a arrecadação.")]]),
        group("Contribuições para o INSS", "Valores descontados dos salários e pagos pelas empresas para a Previdência.",
              [["Arrecadação líquida do INSS", r(19), "Ajuda a pagar as aposentadorias e pensões."]]),
        group("Outras receitas", "Recursos que não vêm dos tributos administrados pela Receita Federal.",
              [[name, r(n), why] for n, name, why in [
                  (24, "Exploração de recursos naturais", "Royalties e participações sobre petróleo, gás, minérios e água."), (22, "Dividendos de estatais", "Parte do lucro que as empresas do governo repassam à União."),
                  (26, "Salário-educação", "Contribuição das empresas para a educação básica."), (25, "Receitas próprias de órgãos", "Valores arrecadados pelos próprios órgãos federais."),
                  (23, "Previdência dos servidores", "Contribuição dos servidores federais para as próprias aposentadorias."), (21, "Concessões e permissões", "Pagamentos para explorar serviços e bens públicos."),
                  (27, "Complemento do FGTS", "Contribuição vinculada ao Fundo de Garantia."), (28, "Demais receitas", "Valores não classificados nos itens anteriores.")]]),
    ]
    gasto = [
        group("Previdência (INSS)", "Aposentadorias, pensões e auxílios de quem contribuiu para o INSS.",
              [["Benefícios pagos pelo INSS", p("2.1"), "O relatório utilizado não separa os valores urbanos e rurais de 2025."]]),
        group("Servidores e militares", "Salários, aposentadorias e pensões do funcionalismo federal.",
              [["Servidores civis na ativa", p("2.2.1"), "Salários e encargos de quem está em atividade."], ["Militares na ativa", p("2.2.2"), "Soldos e encargos das Forças Armadas."],
               ["Aposentadorias e pensões civis", p("2.2.3"), "Pagas a ex-servidores e a seus dependentes."],
               ["Reformas e pensões militares", p("2.2.4"), "Pagas a militares da reserva ou reformados e a seus dependentes."],
               ["Sentenças judiciais", p("2.2.5"), "Valores de pessoal que a Justiça mandou pagar."]]),
        group("Saúde", "Ações e serviços de saúde. Os salários dos servidores federais estão em Servidores e militares.",
              [["Despesa obrigatória", p("2.4.1.3"), "Parte que a lei exige e que o governo não pode reduzir livremente."],
               ["Despesa não obrigatória", p("2.4.2.1"), "Parte que o governo pode ampliar ou reduzir a cada ano."]]),
        group("Assistência social", "Transferência de renda e proteção a famílias de baixa renda.",
              [["Bolsa Família", p("2.4.1.2"), "Pagamento mensal a famílias de baixa renda. Inclui o antigo Auxílio Brasil."],
               ["Benefício de Prestação Continuada (BPC)", p("2.3.5"), "Um salário mínimo mensal a idosos e a pessoas com deficiência de baixa renda."],
               ["Outras ações de assistência", p("2.4.2.8"), "Demais programas e serviços de assistência social."]]),
        group("Educação", "Ações de educação. Os salários dos servidores federais estão em Servidores e militares.",
              [["Fundeb (complemento da União)", p("2.3.10"), "Reforço federal ao fundo que mantém as escolas de estados e municípios."],
               ["Despesa obrigatória", p("2.4.1.4"), "Parte que a lei exige e que o governo não pode reduzir livremente."],
               ["Despesa não obrigatória", p("2.4.2.2"), "Parte que o governo pode ampliar ou reduzir a cada ano."]]),
        group("Abono e seguro-desemprego", "Benefícios pagos a trabalhadores.",
              [["Abono salarial e seguro-desemprego", p("2.3.1"), "O relatório apresenta os dois benefícios somados."]]),
    ]
    other = [["Defesa", p("2.4.2.3"), "Equipamentos e funcionamento das Forças Armadas, sem os soldos."], ["Transporte", p("2.4.2.4"), "Rodovias, ferrovias, portos e aeroportos."],
             ["Administração", p("2.4.2.5"), "Funcionamento da máquina pública."], ["Ciência e tecnologia", p("2.4.2.6"), "Pesquisa e inovação."],
             ["Segurança pública", p("2.4.2.7"), "Ações federais de segurança."], ["Outros programas", p("2.4.2.9"), "Demais despesas não obrigatórias."],
             ["Sentenças judiciais e precatórios", p("2.3.14"), "Dívidas reconhecidas pela Justiça, fora as do INSS e de pessoal."],
             ["Subsídios e Proagro", p("2.3.15"), "Redução de juros e seguro rural, sobretudo para a agricultura."],
             ["Legislativo, Justiça, Ministério Público e Defensoria", p("2.3.12"), "Funcionamento desses órgãos."],
             ["Benefícios a servidores", p("2.4.1.1"), "Auxílios como alimentação e assistência médica."]]
    total = p("2. DESPESA")
    listed = [round(sum(g["v"][k] for g in gasto) + sum(i[1][k] for i in other), 2) for k in (0, 1)]
    other.append(["Demais despesas obrigatórias", [round(total[k] - listed[k], 2) for k in (0, 1)], "Diferença entre o total oficial e os itens listados."])
    gasto.append(group("Demais despesas", "Defesa, transporte, Justiça, ciência, subsídios e outras áreas.", other))
    gasto.append(group("Juros da dívida", "Custo da dívida pública. Inclui juros apurados e ainda não pagos.", [["Juros apurados pelo Banco Central", both(lambda y: -year(74, y)), "Valor calculado pelo Banco Central para o ano."]]))
    gasto.append(group("Transferências a estados e municípios", "Parte dos tributos federais que a lei manda dividir.",
                       [["Fundos de estados e municípios (FPE e FPM)", p("1.1"), "Principal divisão de impostos com estados e prefeituras."], ["Fundos regionais", p("1.2"), "Crédito para o Norte, o Nordeste e o Centro-Oeste."],
                        ["Salário-educação", p("1.3"), "Parcela repassada para a educação básica."], ["Recursos naturais", p("1.4"), "Parcela dos royalties devida a estados e municípios."],
                        ["Cide-Combustíveis", p("1.5"), "Parcela da contribuição sobre combustíveis."], ["Outras transferências", p("1.6"), "Demais repasses previstos em lei."]]))
    for g in gasto:
        g["itens"].sort(key=lambda i: -i[1][0])
    for g in origem:
        g["itens"].sort(key=lambda i: -i[1][0])
    emprestimo = [round(sum(g["v"][k] for g in gasto) - sum(g["v"][k] for g in origem), 2) for k in (0, 1)]

    orcamento = []
    seen = {}
    for i in items:
        if i.get("rotulo") != "Total das Despesas Exceto Intra-Orçamentárias" or i["conta"].startswith("DESPESAS"):
            continue
        column = "d" if i["coluna"].startswith("DOTAÇÃO ATUALIZADA") else "l" if i["coluna"].startswith("DESPESAS LIQUIDADAS ATÉ") else None
        if not column:
            continue
        name = i["conta"]
        if name in FUNCOES:
            seen[column] = {"f": name}
            key = (name, None)
        elif name == "Reserva de Contingência" or name.startswith("TOTAL"):
            seen[column] = None  # rows after the last function are totals, not subfunctions
            continue
        elif not seen.get(column):
            continue
        else:
            key = (seen[column]["f"], re.sub(r"^FU\d+ - ", "", name))
        entry = next((o for o in orcamento if o["k"] == key), None)
        if not entry:
            entry = {"k": key, "d": 0, "l": 0}
            orcamento.append(entry)
        entry[column] = round(i["valor"] / 1e9, 2)
    tree = [{"nome": o["k"][0], "d": o["d"], "l": o["l"],
             "sub": sorted([[s["k"][1], s["d"], s["l"]] for s in orcamento if s["k"][0] == o["k"][0] and s["k"][1] and s["d"] >= 0.05], key=lambda s: -s[1])}
            for o in orcamento if o["k"][1] is None]
    assert len(tree) >= 26, len(tree)
    for t in tree:
        assert abs(sum(s[1] for s in t["sub"]) - t["d"]) < max(1, t["d"] * .02), (t["nome"], t["d"], sum(s[1] for s in t["sub"]))

    areas = ["Previdência Social", "Assistência Social", "Saúde", "Educação", "Defesa Nacional", "Transporte"]
    data = {
        "origem": origem, "gasto": gasto, "emprestimo": emprestimo,
        "orcamento": sorted(tree, key=lambda t: -t["d"]),
        "areas": [[a, value(a, "DOTAÇÃO ATUALIZADA"), value(a, "DESPESAS LIQUIDADAS ATÉ")] for a in areas],
        "juros": {y: round(-year(74, y) / 1000, 1) for y in (2024, 2025)},
        "margem": {y: round(year(65, y) / year(39, y) * 100, 1) for y in (2024, 2025)},
        "margemBase": [round(year(65, 2025) / 1000, 1), round(year(39, 2025) / 1000, 1)],
        "primario": {"2025": cumulative(2025, 45658), "2026": cumulative(2026, 46023)},
        "divida": sorted(([d["data"][3:], float(d["valor"])] for d in json.load(open(debt))), key=lambda d: (d[0][3:], d[0][:2])),
    }
    pathlib.Path(__file__).with_name("dados.js").write_text("window.D = " + json.dumps(data, ensure_ascii=False) + ";\n", encoding="utf-8")
    for g in origem + gasto:
        print(f"{g['nome'][:45]:45} {g['v']}")
    print("emprestimo", emprestimo, "areas no orcamento", len(tree))

main(*sys.argv[1:])
