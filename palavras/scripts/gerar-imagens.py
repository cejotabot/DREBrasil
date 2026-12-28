"""Fotografa o site pronto (dist/) e grava em public/ o cartaz do rio e as prévias de link. Precisa do Firefox.
Uso: npm run build && python3 scripts/gerar-imagens.py && npm run build"""
import functools, http.server, pathlib, subprocess, sys, tempfile, threading, time

RAIZ = pathlib.Path(__file__).resolve().parent.parent
# O Firefox sem janela não fotografa WebGL: a água é copiada para uma imagem comum antes da foto.
MOLDURA = """<!doctype html><body style="margin:0;overflow:hidden"><img src="/__espera" hidden><iframe src="%s" style="border:0;width:calc(100vw / %s);height:calc(100vh / %s);display:block;transform:scale(%s);transform-origin:0 0"></iframe><script>
const f=document.querySelector('iframe');f.onload=()=>setTimeout(()=>{const d=f.contentDocument,c=d.querySelector('#agua'),s=d.createElement('style');s.textContent='%s';d.head.append(s);
if(c){const i=d.createElement('img');i.src=c.toDataURL();i.style.cssText=c.style.cssText+';position:absolute;top:0;left:0;width:100%%';c.after(i)}},2200)</script>"""
JOGO = ".controle,.acoes-topo{display:none!important}.campo{margin-bottom:28px!important}.jogo-topo{padding-top:20px!important}.marcada{background-color:transparent!important}.entrou{background:var(--entra)!important;box-shadow:none!important}"
FOTOS = {"rio-do-dinheiro.png": ("/rio/cartaz/", 540, 960, 2, ""), "previa-rio.png": ("/rio/", 1200, 630, 1, ""), "previa.png": ("/", 1200, 630, 1, ""), "previa-jogo.png": ("/jogo/", 1200, 630, 1, JOGO),
         "previa-apresentacoes.png": ("/apresentacoes/", 1200, 630, 1, ""), "previa-jogos.png": ("/jogos/", 1200, 630, 1, ""), "previa-cidade.png": ("/cidade/cartaz/", 1200, 630, 1, "")}

class Servidor(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path == "/__espera": time.sleep(5); corpo, tipo = b"<svg xmlns='http://www.w3.org/2000/svg'/>", "image/svg+xml"
        elif self.path.startswith("/__foto/"): u = FOTOS[self.path[8:]]; corpo, tipo = (MOLDURA % (u[0], u[3], u[3], u[3], u[4])).encode(), "text/html; charset=utf-8"
        else: return super().do_GET()
        self.send_response(200); self.send_header("Content-Type", tipo); self.end_headers(); self.wfile.write(corpo)

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Servidor, directory=str(RAIZ / "dist")))
threading.Thread(target=srv.serve_forever, daemon=True).start()
def foto(nome):
    _, larg, alt, escala, _ = FOTOS[nome]
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as perfil:
        subprocess.run(["firefox", "--headless", "--no-remote", "--profile", perfil, f"--window-size={larg * escala},{alt * escala}", "--screenshot", str(RAIZ / "public" / nome), f"http://127.0.0.1:{srv.server_port}/__foto/{nome}"], timeout=60, check=True, capture_output=True)
nomes = sys.argv[1:] or list(FOTOS)  # sem argumentos, refaz todas
for par in (nomes[i:i + 2] for i in range(0, len(nomes), 2)):
    ts = [threading.Thread(target=foto, args=(n,)) for n in par]
    [t.start() for t in ts]; [t.join() for t in ts]
subprocess.run(["node", str(RAIZ / "scripts" / "jpg.mjs"), *nomes], cwd=RAIZ, check=True)
nomes = [n.replace(".png", ".jpg") for n in nomes]
print("ok", *(f"{n} {(RAIZ / 'public' / n).stat().st_size // 1024} KB" for n in nomes))
