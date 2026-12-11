/* Página local "Organizar produtos": escolha categoria, nichos e favoritos (Mais pedidos) vendo as fotos.
   Uso:  node tools/organizar.js   (ou dois cliques em "Organizar produtos.bat")
   Roda só neste computador (127.0.0.1). "Publicar" usa o GitHub já configurado aqui; nenhuma senha passa por esta página. */
const http = require("http"), fs = require("fs"), path = require("path"), cp = require("child_process");
const raiz = path.join(__dirname, ".."), PORTA = 5600;
const ARQ = path.join(raiz, "js", "organizacao.js");

/* lê o cadastro: base = como está nos arquivos de produtos; efetivo = com a organização aplicada */
function ler() {
  const w = global.window = { PRODUTOS: [], CATEGORIAS: [], NICHOS: [] };
  ["produtos", "produtos-asia", "produtos-xbz"].forEach(f => (0, eval)(fs.readFileSync(path.join(raiz, "js", f + ".js"), "utf8")));
  const base = {};
  w.PRODUTOS.forEach(p => { base[p.id] = { categoria: p.categoria, nichos: (p.nichos || []).slice() }; });
  (0, eval)(fs.readFileSync(ARQ, "utf8"));
  return { w, base };
}
const igual = (a, b) => a.categoria === b.categoria && JSON.stringify((a.nichos || []).slice().sort()) === JSON.stringify((b.nichos || []).slice().sort());

function dados() {
  const { w } = ler();
  return {
    categorias: w.CATEGORIAS.map(c => ({ id: c.id, nome: c.nome })),
    nichos: w.NICHOS.map(n => ({ id: n.id, nome: n.nome })),
    favoritos: w.FAVORITOS || [],
    produtos: w.PRODUTOS.map(p => ({ id: p.id, nome: p.nome, foto: (p.fotos || [])[0] || "", categoria: p.categoria, nichos: p.nichos || [] })),
  };
}

function salvar(corpo) {
  const { w, base } = ler();
  const cats = new Set(w.CATEGORIAS.map(c => c.id)), nichos = new Set(w.NICHOS.map(n => n.id));
  const org = {};
  w.PRODUTOS.forEach(p => {
    const x = (corpo.produtos || {})[p.id];
    if (!x) return;
    if (!cats.has(x.categoria)) throw new Error("Categoria inválida em " + p.id);
    const n = (x.nichos || []).filter(i => nichos.has(i));
    if (!igual({ categoria: x.categoria, nichos: n }, base[p.id])) org[p.id] = { categoria: x.categoria, nichos: n };
  });
  const ids = new Set(w.PRODUTOS.map(p => p.id));
  const fav = (corpo.favoritos || []).filter(i => ids.has(i)).slice(0, 10);
  const txt = fs.readFileSync(ARQ, "utf8");
  const fim = txt.indexOf("(function () {");
  const cab = txt.slice(0, txt.indexOf("window.ORGANIZACAO"));
  const linhas = Object.keys(org).sort().map(id => "  " + JSON.stringify(id) + ": " + JSON.stringify(org[id]));
  fs.writeFileSync(ARQ, cab + "window.ORGANIZACAO = {" + (linhas.length ? "\n" + linhas.join(",\n") + "\n" : "") + "};\nwindow.FAVORITOS = " + JSON.stringify(fav) + ";\n" + txt.slice(fim));
  // muda a versão do arquivo nas páginas, para o navegador baixar a novidade
  const v = Date.now().toString(36);
  ["index.html", "catalogo.html"].forEach(f => {
    const p = path.join(raiz, f);
    fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/organizacao\.js\?v=[0-9a-z]+/g, "organizacao.js?v=" + v));
  });
  return { alterados: Object.keys(org).length, favoritos: fav.length };
}

function git(...args) { return cp.spawnSync("git", args, { cwd: raiz, encoding: "utf8" }); }
function publicar() {
  const arqs = ["js/organizacao.js", "index.html", "catalogo.html"];
  const st = git("status", "--porcelain", "--", ...arqs);
  if (st.status !== 0) throw new Error("Não consegui falar com o git: " + (st.stderr || st.error));
  if (!st.stdout.trim()) return { msg: "Nada novo para publicar: o site já está igual." };
  const a = git("add", "--", ...arqs);
  if (a.status !== 0) throw new Error(a.stderr);
  const c = git("commit", "-m", "Organização dos produtos: categorias, nichos e favoritos", "--", ...arqs);
  if (c.status !== 0) throw new Error(c.stderr || c.stdout);
  const p = git("push", "origin", "main");
  if (p.status !== 0) throw new Error("O envio ao GitHub falhou: " + (p.stderr || p.stdout));
  return { msg: "Publicado! O site atualiza em cerca de 1 minuto." };
}

const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2" };
const json = (res, cod, o) => { res.writeHead(cod, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(o)); };

http.createServer((req, res) => {
  const host = (req.headers.host || "").split(":")[0];
  if (host !== "localhost" && host !== "127.0.0.1") { res.writeHead(403); return res.end(); }
  const url = decodeURIComponent(req.url.split("?")[0]);
  try {
    if (url === "/api/dados" && req.method === "GET") return json(res, 200, dados());
    if (url === "/api/salvar" || url === "/api/publicar") {
      if (req.method !== "POST" || req.headers["x-organizar"] !== "1") { res.writeHead(403); return res.end(); }
      let b = ""; req.on("data", d => { b += d; if (b.length > 5e6) req.destroy(); });
      return req.on("end", () => {
        try {
          if (url === "/api/salvar") return json(res, 200, salvar(JSON.parse(b || "{}")));
          return json(res, 200, publicar());
        } catch (e) { return json(res, 500, { erro: String(e.message || e) }); }
      });
    }
    if (url === "/" || url === "/organizar") { res.writeHead(302, { Location: "/tools/organizar.html" }); return res.end(); }
    const arq = path.normalize(path.join(raiz, url));
    if (!arq.startsWith(raiz) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end("não encontrado"); }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(arq).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    fs.createReadStream(arq).pipe(res);
  } catch (e) { json(res, 500, { erro: String(e.message || e) }); }
}).listen(PORTA, "127.0.0.1", () => {
  const u = "http://localhost:" + PORTA + "/tools/organizar.html";
  console.log("Organizar produtos aberto em " + u + "\nDeixe esta janela aberta enquanto trabalha; feche-a quando terminar.");
  if (!process.argv.includes("--sem-abrir")) cp.exec(process.platform === "win32" ? 'start "" "' + u + '"' : "xdg-open " + u);
}).on("error", e => { console.error(e.code === "EADDRINUSE" ? "A página já está aberta em http://localhost:" + PORTA + "/tools/organizar.html" : e.message); process.exit(1); });
