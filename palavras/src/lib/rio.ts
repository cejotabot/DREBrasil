// A represa vista de cima. Cada gasto é uma faixa do rio que se separa e sai pela lateral; a largura é o dinheiro.
interface Ponto { x: number; y: number; nx: number; ny: number; s: number; w: number; esq: number; dir: number }
const suave = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const BORDA = 7; // areia molhada para fora da margem

const VERT = `attribute vec2 p; attribute vec4 q; attribute vec2 k; uniform vec2 tela; uniform float topo; varying highp vec4 v; varying highp vec2 g; varying highp vec2 m;
void main(){ v=q; g=k; m=p; vec2 c=vec2(p.x/tela.x*2.-1., 1.-(p.y-topo)/tela.y*2.); gl_Position=vec4(c,0.,1.); }`;
// v: através, ao longo, distância da margem esquerda e da direita. g: tipo de água, começo da espuma.
const FRAG = `precision highp float; varying highp vec4 v; varying highp vec2 g; varying highp vec2 m; uniform float t; uniform float espuma;
float h(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  float d=min(v.z,v.w)+(n(m*.09)-.5)*5.;
  if(g.x>1.5 && g.x<2.5){ // leito seco
    vec2 c=m*.075, i=floor(c); float a=9.,b=9.;
    for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 o=i+vec2(x,y); float e=length(o+vec2(h(o),h(o+7.))-c); if(e<a){b=a;a=e;} else if(e<b) b=e; }
    vec3 s=mix(vec3(.36,.22,.15),vec3(.62,.46,.33)+.08*n(m*.2),smoothstep(.02,.12,b-a));
    float al=smoothstep(-1.,4.,d); gl_FragColor=vec4(s*al,al); return; }
  bool lago=g.x>2.5; float div=(g.x>.5&&g.x<1.5)||g.x>3.5?1.:0.;
  float r=lago?t*9.:t*95.; vec2 f=vec2(v.x,v.y-r);
  mat2 gira=mat2(.8,.6,-.6,.8); vec2 l1=gira*m, l2=gira*l1;
  float a=lago? n(l1*.011+vec2(t*.05,0.)+n(l2*.02)*1.4)*.5+n(l2*.031-vec2(0.,t*.12))*.3+n(l1*.08+vec2(t*.2))*.2 : n(vec2(f.x*.085+n(f*vec2(.03,.012))*1.6,f.y*.013))*.62+n(vec2(f.x*.22,f.y*.034))*.38;
  float b=lago? n(m*vec2(.05,.13)+vec2(t*.5,-t*.35))*n(m*vec2(.07,.17)-vec2(t*.4,-t*.2)) : n(vec2(f.x*.33+n(f*.03)*2.,f.y*.028));
  vec3 fundo=mix(vec3(.015,.27,.36),vec3(.17,.05,.12),div), claro=mix(vec3(.10,.62,.66),vec3(.47,.13,.25),div), luz=mix(vec3(.82,.98,.95),vec3(.95,.62,.66),div);
  vec3 c=mix(claro,fundo,smoothstep(.2,.8,a)*.8+smoothstep(0.,26.,d)*.2);
  if(lago){ // fundo escuro no meio, raso claro na margem
    vec3 meio=mix(vec3(.02,.29,.39),vec3(.20,.05,.13),div), raso=mix(vec3(.30,.78,.72),vec3(.62,.24,.34),div);
    c=mix(raso,mix(claro,meio,.55+.45*smoothstep(0.,120.,d)),smoothstep(0.,46.,d+(a-.5)*26.)); c*=.88+.24*a;
    vec2 q=vec2(m.x*.045+n(m*.02)*1.5,m.y*.16+n(m*.035)*1.8); float rug=n(q)*.6+n(q*2.3+7.)*.4;
    c=mix(c,luz,smoothstep(.60,.78,rug)*.16*smoothstep(8.,60.,d)); b=0.;
  }
  c=mix(c,luz,(lago?smoothstep(.42,.62,b)*.35:smoothstep(.72,.86,b)*.5));
  c=mix(c,luz,smoothstep(6.,1.,d)*(.35+.5*n(vec2(m.x*.2,m.y*.2-t*3.)))); // espuma da margem
  float e=clamp(1.-(m.y-g.y)/(espuma*(1.-.5*div)),0.,1.)*step(g.y,m.y);
  if(!lago && e>0.){ float z=n(vec2(m.x*.13,m.y*.035))*.5+n(vec2(m.x*.07+9.,m.y*.09))*.3+n(m*.14+3.)*.2; c=mix(c,mix(vec3(.95,1.,.99),vec3(.93,.74,.78),div),smoothstep(.74-e*.95,1.-e*.85,z)*.94); }
  float ag=smoothstep(0.,1.6,d), mol=smoothstep(-6.,0.,d)*.5; vec3 areia=vec3(.20,.09,.05);
  float al=mix(mol,1.,ag); gl_FragColor=vec4(mix(areia*mol,c,ag),al);
}`;

export function iniciar() {
  const cena = document.querySelector<HTMLElement>("#cena")!, tela = document.querySelector<HTMLCanvasElement>("#agua")!;
  const gl = tela.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: true });
  chao(cena);
  if (!gl) return void cena.classList.add("sem-agua");
  const prog = gl.createProgram()!;
  for (const [tipo, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(tipo)!; gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return void cena.classList.add("sem-agua"); }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  // Ligar os atributos só depois de haver dados: antes disso, o Firefox não desenha nada.
  const ligar = () => (["p", "q", "k"] as const).forEach((nome, i) => { const l = gl.getAttribLocation(prog, nome); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, i === 1 ? 4 : 2, gl.FLOAT, false, 32, [0, 8, 24][i]!); });
  const U = (n: string) => gl.getUniformLocation(prog, n), uT = U("t"), uTela = U("tela"), uTopo = U("topo");

  let quantos = 0, W = 0, H = 0, topo = -1, dpr = 1;
  const montar = () => {
    W = cena.clientWidth; const vh = innerHeight, y0 = cena.getBoundingClientRect().top;
    const pos = (e: Element) => e.getBoundingClientRect().top - y0;
    H = Math.min(Math.round(vh * 2.2), cena.offsetHeight); dpr = +(cena.dataset.nitidez ?? 0) || Math.min(devicePixelRatio || 1, W > 900 ? 1.5 : 2);
    tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr); tela.style.height = `${H}px`; gl.viewport(0, 0, tela.width, tela.height);
    const verts: number[] = [];
    const fita = (ps: Ponto[], a0: number, tipo: number, espuma: number) => {
      for (let i = 1; i < ps.length; i++) {
        const v = [ps[i - 1]!, ps[i]!].map((p) => [-1, 1].map((l) => {
          const o = l * (p.w / 2 + BORDA), local = o + p.w / 2;
          return [p.x + p.nx * o, p.y + p.ny * o, a0 + local, p.s, p.esq + local, p.dir + p.w - local, tipo, espuma];
        }));
        verts.push(...v[0]![0]!, ...v[0]![1]!, ...v[1]![0]!, ...v[1]![0]!, ...v[0]![1]!, ...v[1]![1]!);
      }
    };
    const caixa = (a: number, b: number, tipo: number, dTopo: number) => {
      const c = (x: number, y: number) => [x, y, x, y, y - a + dTopo, 999, tipo, 0];
      verts.push(...c(0, a), ...c(W, a), ...c(0, b), ...c(0, b), ...c(W, a), ...c(W, b));
    };

    const elMuro = document.querySelector<HTMLElement>("#muro")!, muro = pos(elMuro) + 34, compacto = "compacto" in cena.dataset, total = +cena.dataset.total!, esc = (Math.min(W, 640) * (compacto ? 0.3 : 0.45)) / total;
    const secs = [...document.querySelectorAll<HTMLElement>("[data-gasto]")].map((e) => ({ y: pos(e), v: +e.dataset.gasto!, lado: e.dataset.lado === "e" ? -1 : 1, divida: "divida" in e.dataset, corte: pos(e.querySelector("[data-corte]")!) + 14 }));
    const agua = secs.filter((s) => !s.divida), juros = secs.find((s) => s.divida)!;
    cena.style.setProperty("--rio", `${total * esc}px`);
    // Margens da represa: recortadas, com uma ponta de terra entrando pela direita, longe do título.
    const onda = (y: number, f: number) => Math.sin(y / 37 + f) * 0.5 + Math.sin(y / 17 + f * 2.3) * 0.3 + Math.sin(y / 71 + f * 0.7) * 0.7;
    const margem = (y: number) => {
      const k = Math.min(1, W / 700), ponta = Math.exp(-(((y - muro * 0.6) / (muro * 0.13)) ** 2)) * W * 0.2;
      return { e: 9 + 7 * k + onda(y, 1) * (6 + 14 * k), d: W - (14 + 14 * k + onda(y, 4) * (8 + 16 * k) + ponta) };
    };
    const represa: Ponto[] = [];
    for (let yy = -12; yy <= muro + 12; yy += 6) { const m = margem(yy); represa.push({ x: (m.e + m.d) / 2, y: yy, nx: 1, ny: 0, s: yy, w: m.d - m.e, esq: 0, dir: 0 }); }
    fita(represa, 0, 3, 0);

    // Centro do rio: longe do texto enquanto passa por ele, e muda de lado entre uma seção e outra.
    const resta = agua.map((_, i) => agua.slice(i).reduce((a, s) => a + s.v * esc, 0));
    const alvo = (lado: number, w: number) => compacto ? W / 2 : W / 2 - lado * Math.min(W / 2 - w / 2 - 16, 150);
    const trechos: { de: number; a: number; y0: number; y1: number }[] = [];
    let x = alvo(agua[0]!.lado, resta[0]!), y = muro;
    cena.style.setProperty("--comporta", `${x}px`);
    agua.forEach((s, i) => { const a = alvo(s.lado, resta[i]!); trechos.push({ de: x, a, y0: y, y1: compacto ? s.corte - 8 : s.y + 24 }); x = a - (s.lado * s.v * esc) / 2; y = s.corte + (compacto ? 8 : 90 + s.v * esc); });
    const wj = juros.v * esc, aj = alvo(juros.lado, wj);
    trechos.push({ de: x, a: W / 2, y0: agua.at(-1)!.corte + (compacto ? 0 : 60), y1: compacto ? agua.at(-1)!.corte + 50 : juros.y - 460 }, { de: W / 2, a: aj, y0: compacto ? juros.corte - 60 : juros.y - 230, y1: compacto ? juros.corte - 8 : juros.y + 24 });
    const centro = (i: number, y: number) => { const t = trechos[i]!, f = Math.min(1, Math.max(0, (y - t.y0) / (t.y1 - t.y0))); return { x: t.de + (t.a - t.de) * suave(f), inc: ((t.a - t.de) * 6 * f * (1 - f)) / (t.y1 - t.y0) }; };

    // Ordem na largura do rio: quem sai primeiro pela esquerda fica mais à esquerda.
    const ordem = [...agua.keys()].sort((a, b) => { const A = agua[a]!, B = agua[b]!; return A.lado !== B.lado ? A.lado - B.lado : A.lado < 0 ? a - b : b - a; });
    const ult = agua.at(-1)!, seco: Ponto[] = [], cSeco = pos(document.querySelector("#caminhoes")!) + (compacto ? 22 : 60);
    reto(seco, ult.corte - 40, cSeco + 60, (yy) => ult.v * esc + (wj - ult.v * esc) * suave((yy - ult.corte + 40) / (compacto ? 80 : 190))); fita(seco, 0, 2, 0);
    agua.forEach((s, k) => {
      const w = s.v * esc, ps: Ponto[] = []; let a0 = 0; for (const o of ordem) { if (o === k) break; a0 += agua[o]!.v * esc; }
      const antes = (i: number) => ordem.slice(0, ordem.indexOf(k)).filter((o) => o >= i).reduce((a, o) => a + agua[o]!.v * esc, 0);
      const ponto = (i: number, y: number) => {
        const c = centro(i, y), est = Math.sqrt(1 + c.inc * c.inc), e = antes(i), R = resta[i]!;
        // Margem recém-aberta: aparece aos poucos na bifurcação.
        const ant = i ? agua[i - 1]! : undefined, abre = ant ? ant.v * esc * (1 - suave((y - ant.corte) / 80)) : 0;
        ps.push({ x: c.x + (e + w / 2 - R / 2) * est, y, nx: est, ny: 0, s: y, w, esq: e + (ant?.lado === -1 ? abre : 0), dir: R - e - w + (ant?.lado === 1 ? abre : 0) });
      };
      for (let i = 0; i <= k; i++) for (let yy = i ? agua[i - 1]!.corte : muro; yy < agua[i]!.corte; yy += 6) ponto(i, yy);
      ponto(k, s.corte); sair(ps, s.lado, w, resta[k]! - w); fita(ps, a0, 0, muro + (compacto ? 12 : 44));
    });
    function sair(ps: Ponto[], lado: number, w: number, vizinho: number) {
      const p0 = ps.at(-1)!, fim = lado < 0 ? -30 : W + 30, queda = compacto ? 14 + w * 0.55 : 74 + w * 0.8, dist = fim - p0.x, n = 44;
      const B = [[p0.x, p0.y], [p0.x, p0.y + queda * 0.95], [p0.x + dist * 0.25, p0.y + queda], [fim, p0.y + queda]] as const;
      let s = p0.s, ux = p0.x, uy = p0.y;
      for (let j = 1; j <= n; j++) {
        const t = j / n, m = 1 - t, b = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t], d = [3 * m * m, 6 * m * t, 3 * t * t];
        const X = B.reduce((a, p, i) => a + p[0] * b[i]!, 0), Y = B.reduce((a, p, i) => a + p[1] * b[i]!, 0);
        let dx = 0, dy = 0; for (let i = 0; i < 3; i++) { dx += (B[i + 1]![0] - B[i]![0]) * d[i]!; dy += (B[i + 1]![1] - B[i]![1]) * d[i]!; }
        const l = Math.hypot(dx, dy) || 1; s += Math.hypot(X - ux, Y - uy); ux = X; uy = Y;
        const cola = vizinho * (1 - suave((s - p0.s) / 80));
        ps.push({ x: X, y: Y, nx: dy / l, ny: -dx / l, s, w, esq: lado > 0 ? cola : 0, dir: lado < 0 ? cola : 0 });
      }
    }

    // Leito seco e, dos caminhões em diante, a água emprestada.
    const chega = cSeco, emp: Ponto[] = [];
    function reto(ps: Ponto[], a: number, b: number, larg = (_: number) => wj) { const u = agua.length; for (let yy = a; yy <= b; yy += 6) { const i = yy < trechos[u + 1]!.y0 ? u : u + 1, c = centro(i, yy), est = Math.sqrt(1 + c.inc * c.inc); ps.push({ x: c.x, y: yy, nx: est, ny: 0, s: yy, w: larg(yy), esq: 0, dir: 0 }); } }
    reto(emp, chega, juros.corte); sair(emp, juros.lado, wj, 0); fita(emp, 0, 1, chega);
    cena.style.setProperty("--leito", `${W / 2}px`);
    // O lago da dívida tem a mesma escala de área da represa de cima.
    const lago = document.querySelector<HTMLElement>("#lago")!; if (!compacto) lago.style.height = `${Math.round(muro * +lago.dataset.vezes!)}px`;
    caixa(pos(lago), pos(lago) + lago.offsetHeight, 4, -8);

    barragem(elMuro, W, alvo(agua[0]!.lado, resta[0]!), total * esc, compacto);
    mata(document.querySelector("#mata")!, W, muro, margem, alvo(agua[0]!.lado, resta[0]!), total * esc, compacto);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW); ligar(); quantos = verts.length / 8; topo = -1;
  };

  // Água parada: só desenha de novo quando a tela muda de lugar.
  const pintar = () => {
    pedido = 0;
    const sy = scrollY - cena.offsetTop, vh = innerHeight, max = Math.max(0, cena.offsetHeight - H);
    if (topo >= 0 && (sy >= topo + 60 || topo === 0) && (sy + vh <= topo + H - 60 || topo >= max)) return;
    topo = Math.min(max, Math.max(0, Math.round(sy - (H - vh) / 2)));
    tela.style.transform = `translateY(${topo}px)`;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uT, 8); gl.uniform1f(U("espuma"), "compacto" in cena.dataset ? 60 : 150); gl.uniform2f(uTela, W, H); gl.uniform1f(uTopo, topo); gl.drawArrays(gl.TRIANGLES, 0, quantos);
  };
  let pedido = 0;
  const pedir = () => (pedido ||= requestAnimationFrame(pintar));
  const refazer = () => { montar(); pintar(); };
  refazer(); addEventListener("scroll", pedir, { passive: true });
  let larg = innerWidth, espera = 0;
  addEventListener("resize", () => { if (innerWidth === larg) return; larg = innerWidth; clearTimeout(espera); espera = window.setTimeout(refazer, 120); });
  document.fonts.ready.then(refazer);
}

/** Terra vermelha com mato, desenhada uma vez e repetida. */
function chao(cena: HTMLElement) {
  const T = 640, c = document.createElement("canvas"), x = c.getContext("2d")!; c.width = c.height = T;
  let r = 7; const a = () => (r = (r * 16807) % 2147483647) / 2147483647;
  x.fillStyle = "#a5502c"; x.fillRect(0, 0, T, T);
  const mancha = (px: number, py: number, raio: number, cor: string) => { for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) { if (px + ox + raio < 0 || px + ox - raio > T || py + oy + raio < 0 || py + oy - raio > T) continue; const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, raio); g.addColorStop(0, cor); g.addColorStop(1, "transparent"); x.fillStyle = g; x.fillRect(px + ox - raio, py + oy - raio, raio * 2, raio * 2); } };
  for (let i = 0; i < 46; i++) mancha(a() * T, a() * T, 50 + a() * 120, a() < 0.5 ? "rgb(122 52 26 / .32)" : "rgb(206 120 70 / .28)");
  for (let i = 0; i < 5200; i++) { x.fillStyle = a() < 0.5 ? "rgb(90 36 18 / .3)" : "rgb(232 160 110 / .22)"; x.fillRect(a() * T, a() * T, 1 + a() * 1.6, 1 + a() * 1.6); }
  const moitas = Array.from({ length: 210 }, () => { const q = a() * T, w = a() * T, d = Math.sin(q / 71) + Math.cos(w / 93); return { q, w, d, z: 2 + a() * a() * 9 }; }).filter((m) => m.d > -0.5);
  for (const m of moitas) for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) {
    const X = m.q + ox, Y = m.w + oy; if (X < -20 || X > T + 20 || Y < -20 || Y > T + 20) continue;
    const bola = (dx: number, dy: number, z: number, cor: string) => { x.fillStyle = cor; x.beginPath(); x.arc(X + dx, Y + dy, z, 0, 7); x.fill(); };
    bola(m.z * 0.5, m.z * 0.6, m.z * 1.05, "rgb(50 18 10 / .45)"); bola(0, 0, m.z, "#4c5426"); bola(-m.z * 0.45, m.z * 0.3, m.z * 0.62, "#5a6530"); bola(-m.z * 0.2, -m.z * 0.3, m.z * 0.55, "#77813f");
  }
  c.toBlob((b) => b && cena.style.setProperty("--chao", `url(${URL.createObjectURL(b)})`));
}

const semente = (r: number) => () => (r = (r * 16807) % 2147483647) / 2147483647;

/** Barragem em arco, com a estrada no alto, a parede descendo e os vertedouros por onde sai o rio. */
function barragem(el: HTMLElement, W: number, rio: number, larg: number, mini: boolean) {
  const alt = mini ? 78 : 122, sag = Math.min(34, W * 0.05), e = mini ? 0.62 : 1, y = (x: number, d = 0) => (4 + d * e + sag * ((2 * x) / W - 1) ** 2).toFixed(1);
  const arco = (d: number) => Array.from({ length: 25 }, (_, i) => `${((W * i) / 24).toFixed(1)} ${y((W * i) / 24, d)}`);
  const faixa = (a: number, b: number, cor: string) => `<path d="M${arco(a).join("L")}L${arco(b).reverse().join("L")}Z" fill="${cor}"/>`;
  const a = semente(11), juntas = Array.from({ length: Math.ceil(W / 22) }, (_, i) => { const x = i * 22 + 8; return `<path d="M${x} ${y(x, 21)}V${y(x, 78)}" stroke="#3b342a" stroke-opacity="${(0.12 + a() * 0.14).toFixed(2)}" stroke-width="1.500"/>`; }).join("");
  const manchas = Array.from({ length: Math.ceil(W / 16) }, () => { const x = a() * W, w = 2 + a() * 5; return `<path d="M${x.toFixed(1)} ${y(x, 22)}h${w.toFixed(1)}l-1 ${((14 + a() * 38) * e).toFixed(1)}h-${(w * 0.5).toFixed(1)}z" fill="#4b4335" opacity="${(0.08 + a() * 0.12).toFixed(2)}"/>`; }).join("");
  const n = Math.max(4, Math.round(larg / (mini ? 26 : 31))), v = larg / n, x0 = rio - larg / 2;
  const vaos = Array.from({ length: n }, (_, i) => {
    const x = x0 + i * v, fios = Array.from({ length: 5 }, () => { const f = x + 5 + a() * (v - 10); return `<path d="M${f.toFixed(1)} ${y(f, 24 + a() * 20)}V${y(f, 66 + a() * 40)}" stroke="#4aa9b4" stroke-opacity="${(0.25 + a() * 0.4).toFixed(2)}" stroke-width="${(1 + a() * 2).toFixed(1)}"/>`; }).join("");
    return `<path d="M${x + 3} ${y(x, 16)}H${x + v - 3}V${y(x, 112)}H${x + 3}Z" fill="url(#agua-cai)"/>${fios}`;
  }).join("");
  const pilares = Array.from({ length: n + 1 }, (_, i) => { const x = x0 + i * v; return `<path d="M${x + 3} ${y(x, 12)}h5V${y(x, 84)}h-5z" fill="#1e1710" opacity=".35"/><path d="M${x - 3} ${y(x, -5)}h6V${y(x, 80)}h-6z" fill="#efe8da"/><path d="M${x + 1} ${y(x, -5)}h2V${y(x, 80)}h-2z" fill="#b8ae9b"/>`; }).join("");
  const carros = [0.13, 0.36, 0.71, 0.9].map((p, i) => { const x = p * W; return `<rect x="${x}" y="${+y(x, 6) + (i % 2 ? 0 : 3) * e}" width="${8 * e}" height="${3.6 * e}" rx="1" fill="${["#d8382c", "#f4f4f2", "#f0b51f", "#2e5fa8"][i]}"/>`; }).join("");
  el.style.height = `${alt}px`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${alt}" width="${W}" height="${alt}" style="overflow:visible;display:block">
<defs><linearGradient id="parede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8cfbe"/><stop offset=".55" stop-color="#a99f8c"/><stop offset="1" stop-color="#6f6555"/></linearGradient>
<linearGradient id="agua-cai" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f97a4"/><stop offset=".25" stop-color="#c9efec"/><stop offset="1" stop-color="#f6fffd"/></linearGradient>
<filter id="fofo"><feGaussianBlur stdDeviation="7"/></filter></defs>
<g filter="url(#fofo)" opacity=".5">${faixa(60, 104, "#1c0d06")}</g>
${faixa(-3, 0, "#063c4a")}${faixa(18, 80, "url(#parede)")}${juntas}${manchas}${faixa(74, 80, "#5a5143")}
${vaos}${pilares}
${faixa(17, 22, "#6b614f")}${faixa(0, 18, "#eee7d9")}${faixa(3, 15, "#4a4b4d")}
<path d="M${arco(9).join("L")}" fill="none" stroke="#f3d36a" stroke-width="1" stroke-dasharray="7 6"/>${carros}</svg>`;
}

/** Mata em volta da represa e no pé da barragem. */
function mata(c: HTMLCanvasElement, W: number, muro: number, margem: (y: number) => { e: number; d: number }, rio: number, larg: number, mini: boolean) {
  const H = muro + (mini ? 70 : 330), k = mini ? 2 : Math.min(devicePixelRatio || 1, 2), x = c.getContext("2d")!, a = semente(23);
  c.width = W * k; c.height = H * k; c.style.height = `${H}px`; x.scale(k, k);
  const copas: [number, number, number][] = [], z = mini ? 0.6 : 1;
  for (let y = -8; y < muro - 30; y += 7 * z) {
    const m = margem(y);
    for (const [borda, dir] of [[m.e, -1], [m.d, 1]] as const) {
      const fundo = dir < 0 ? borda : W - borda, qtd = 1 + Math.floor((fundo + 10) / (13 * z));
      for (let i = 0; i < qtd; i++) if (a() < 0.86) copas.push([borda + dir * (4 + a() * (fundo + 8)), y + a() * 9, (4 + a() * 7) * z]);
    }
  }
  // No pé da barragem a mata rareia conforme desce.
  const pe = muro + (mini ? 46 : 92);
  for (let i = 0; i < (W * (mini ? 0.35 : 0.5)); i++) {
    const X = a() * W, d = a() ** 2.2 * (H - pe - 18), longe = Math.abs(X - rio) - larg / 2;
    if (longe > 12) copas.push([X, pe + d, (3 + a() * 7) * z]);
  }
  copas.sort((p, q) => p[1] - q[1]);
  const bola = (X: number, Y: number, r: number, cor: string) => { x.fillStyle = cor; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  for (const [X, Y, r] of copas) bola(X + r * 0.55, Y + r * 0.65, r * 1.1, "rgb(12 22 10 / .32)");
  const tons = [["#23421f", "#33592a", "#4d7a38"], ["#2b4a1e", "#3f652a", "#628a3c"], ["#1d3b22", "#2b5230", "#43723f"]];
  for (const [X, Y, r] of copas) { const [b1, b2, b3] = tons[Math.floor(a() * 3)]!; bola(X, Y, r, b1!); bola(X - r * 0.2, Y - r * 0.2, r * 0.72, b2!); bola(X - r * 0.36, Y - r * 0.38, r * 0.36, b3!); }
}
