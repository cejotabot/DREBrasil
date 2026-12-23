"""Gera src/dados/ppa2024.json: metas dos objetivos do PPA 2024-2027 e o alcançado em 2024, por órgão.

Fontes (Ministério do Planejamento): dados abertos do PPA (órgão, polaridade) e o Volume 2 do Relatório
de Monitoramento, um PDF de 21 MB (quantidade alcançada). Precisa do pdftotext.
"""
import collections, csv, io, json, pathlib, re, subprocess, tempfile, urllib.request, zipfile

SITE = "https://www.gov.br/planejamento/pt-br/assuntos/planejamento/plano-plurianual/arquivos/"
DADOS = SITE + "lei-do-ppa-2024-2027/revisao-2026/dados-abertos_ppa_2024_2027-revisao_2026.zip/@@display-file/file"
RELATORIO = SITE + "arquivos-ppa-2024-2027/gestao-do-ppa-2024-2027/monitoramento-ppa-2024-2027/2025_08_11_vol2_rma2025.pdf/@@display-file/file"
DESTINO = pathlib.Path(__file__).resolve().parent.parent / "src" / "dados" / "ppa2024.json"


def baixar(url):
    pedido = urllib.request.Request(url, headers={"User-Agent": "painel-dados"})
    with urllib.request.urlopen(pedido, timeout=300) as r:
        return r.read()


def tabela(z, nome):
    bruto = z.read(f"PPA_2024_2027/DADOS/{nome}_2024.csv")
    try:
        texto = bruto.decode("utf-8-sig")
    except UnicodeDecodeError:
        texto = bruto.decode("latin-1")
    return list(csv.DictReader(io.StringIO(texto, newline=""), delimiter=";"))


def numero(s):
    try:
        return float((s or "").strip().replace(".", "").replace(",", "."))
    except ValueError:
        return None


def limpo(s):
    return re.sub(r"\s+", " ", s or "").strip(" ?.;")


def situacao(alvo, feito, menor):
    """Regra fixa. "duvidosa" = os números parecem estar em unidades diferentes; não julga."""
    if alvo is None or feito is None:
        return "sem-dado"
    if alvo == 0:
        return "cumprida" if (feito <= 0 if menor else feito >= 0) else "nao"
    razao = feito / alvo
    if razao > 5 or (0 < razao < 0.05) or (alvo <= 1 and feito > 2):
        return "duvidosa"
    if (feito <= alvo) if menor else (feito >= alvo):
        return "cumprida"
    perto = feito <= alvo * 1.05 if menor else feito >= alvo * 0.95
    return "quase" if perto else "nao"


def main():
    with tempfile.TemporaryDirectory() as tmp:
        pdf = pathlib.Path(tmp) / "relatorio.pdf"
        pdf.write_bytes(baixar(RELATORIO))
        texto = subprocess.run(["pdftotext", "-layout", str(pdf), "-"], capture_output=True, check=True).stdout.decode()
    z = zipfile.ZipFile(io.BytesIO(baixar(DADOS)))
    indicadores = {r["Indicador"]: r for r in tabela(z, "Indicador_Objetivo_Específico")}
    objetivos = {r["Objetivo Específico"]: r for r in tabela(z, "Objetivo_Específico")}

    texto = re.sub(r"\n\s*Ministério do Planejamento e Orçamento\s+\d+\s*\n\s*Relatório de Monitoramento[^\n]*\n\s*Ano-base[^\n]*", "", texto)
    partes = re.split(r"(?m)^\s*(Indicador: \d+ - |Meta: [0-9A-Z]{4} - )", texto)
    orgaos = collections.defaultdict(list)
    indicador, vistas = None, set()
    for cabecalho, corpo in zip(partes[1::2], partes[2::2]):
        if cabecalho.startswith("Indicador"):
            indicador = cabecalho.split()[1]
            continue
        codigo = cabecalho.split()[1]
        r = indicadores.get(indicador)
        if not r or (indicador, codigo) in vistas:
            continue
        vistas.add((indicador, codigo))
        alvo_m = re.search(r"Meta prevista para 2024:\s*([^\n]*)", corpo)
        feito_m = re.search(r"Quantidade alcançada:\s*([^\n]*)", corpo)
        alvo, feito = numero(alvo_m and alvo_m.group(1)), numero(feito_m and feito_m.group(1))
        restricao = re.search(r"Restrições para o alcance da meta:(.*?)(?:Sinalização de necessidade|Há previsão|\Z)", corpo, re.S)
        titulo = re.split(r"\n\s*\n|Informações básicas", corpo)[0]
        titulo = re.sub(r"\s*\([^()]*(?:\([^()]*\))?[^()]*\)\s*$", "", limpo(titulo))
        menor = "menor melhor" in r["Polaridade"].lower()
        orgao = objetivos[r["Objetivo Específico"]]["Órgão"].split(" - ", 1)[0]
        nome = limpo(r["Denominação"])
        orgaos[orgao].append({
            "meta": titulo, "indicador": nome, "percentual": nome.lower().startswith(("percentual", "proporção")),
            "alvo": alvo, "feito": feito, "menorMelhor": menor,
            # A meta manda reduzir, mas a fonte diz "quanto maior melhor": contradição, não dá para julgar.
            "situacao": "duvidosa" if titulo.startswith(("Reduzir", "Diminuir")) and not menor and feito is not None else situacao(alvo, feito, menor),
            "motivo": limpo(restricao.group(1))[:400] if restricao else "",
        })

    nomes = dict(o["Órgão"].split(" - ", 1) for o in objetivos.values() if " - " in o["Órgão"])
    total = sum(len(v) for v in orgaos.values())
    assert total > 350, f"só {total} metas extraídas: o formato do relatório mudou?"
    DESTINO.write_text(json.dumps({
        "ano": 2024,
        "fonte": "Ministério do Planejamento, Relatório de Monitoramento do PPA, ano-base 2024, Volume 2",
        "url": RELATORIO,
        "orgaos": {k: {"nome": nomes[k], "metas": v} for k, v in sorted(orgaos.items())},
    }, ensure_ascii=False, indent=1) + "\n")
    print(total, "metas,", len(orgaos), "órgãos", collections.Counter(m["situacao"] for v in orgaos.values() for m in v))


main()
