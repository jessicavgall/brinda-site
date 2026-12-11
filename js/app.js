(function () {
  document.documentElement.classList.add("js");
  var B = window.BRINDA, CATS = window.CATEGORIAS, PRODS = window.PRODUTOS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var catDe = function (id) { return CATS.filter(function (c) { return c.id === id; })[0] || {}; };
  var cap = function (s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); };
  var wa = function (txt) { return "https://wa.me/" + B.whatsapp + (txt ? "?text=" + encodeURIComponent(txt) : ""); };
  var ICON_WA = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.7 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';

  /* link do produto: só o nome (sem código nem fornecedor); nomes repetidos ganham -2, -3... */
  var slugar = function (t) { return String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); };
  (function () { var usados = {}; PRODS.forEach(function (p) { var b = slugar(String(p.nome).replace(new RegExp("(^|[^a-z0-9])" + String(p.codigo || "x").replace(/[^A-Za-z0-9]/g, "") + "($|[^a-z0-9])", "ig"), " ")) || "produto", s = b, n = 1; while (usados[s]) s = b + "-" + (++n); usados[s] = 1; p.slug = s; }); })();
  var porSlug = function (s) { return PRODS.filter(function (p) { return p.slug === s; })[0]; };
  var porId = function (id) { return PRODS.filter(function (p) { return p.id === id; })[0]; };
  var linkProd = function (p) { return "catalogo.html?p=" + encodeURIComponent(p.slug); };
  PRODS.forEach(function (p) { if (!p.fotos) p.fotos = p.foto ? [p.foto] : []; });
  // categorias sem produto ficam escondidas; aparecem sozinhas quando receberem o primeiro produto
  CATS = CATS.filter(function (c) { return PRODS.some(function (p) { return p.categoria === c.id; }); });

  /* ---------- orçamento (guardado no navegador) ---------- */
  var orc = [];
  try { orc = JSON.parse(localStorage.getItem("brinda_orc") || "[]"); } catch (e) {}
  orc = orc.filter(function (i) { return porId(i.id); });
  function salvar() { try { localStorage.setItem("brinda_orc", JSON.stringify(orc)); } catch (e) {} atualizar(); }
  function adicionar(id, o) {
    o = o || {};
    var it = orc.filter(function (i) { return i.id === id && (i.cor || "") === (o.cor || ""); })[0];
    if (it) { if (o.qtd) it.qtd = o.qtd; if (o.obs) it.obs = o.obs; }
    else orc.push({ id: id, qtd: o.qtd || 100, cor: o.cor || "", obs: o.obs || "" });
    salvar(); aviso("Adicionado ao orçamento");
    var b = $("#abrir-orc"); if (b) { b.classList.remove("pulo"); void b.offsetWidth; b.classList.add("pulo"); }
    if (o.abrir) abrirOrc();
  }
  window.BrindaOrc = { adicionar: adicionar };
  function aviso(t) {
    var a = $("#aviso"); a.textContent = t; a.classList.add("on");
    clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.classList.remove("on"); }, 1800);
  }
  var detItem = function (i) { return [i.cor ? "cor " + i.cor : "", i.obs || ""].filter(Boolean).join(" · "); };

  /* ---------- estrutura comum ---------- */
  var MSG_AJUDA = "Olá! Ainda não sei o que escolher e queria uma sugestão da Brinda.\n\nOcasião: \nPúblico: \nQuantidade: \nPrazo: ";
  var pagina = document.body.getAttribute("data-pagina");
  var casa = pagina === "home" ? "" : "index.html";
  $("#topo").innerHTML =
    '<header class="site"><div class="wrap"><a href="index.html" class="logo"><img src="img/logo.png" alt="Brinda Personalizados" width="1415" height="397"></a>' +
    '<nav id="nav" aria-label="Menu principal"><a href="catalogo.html"' + (pagina === "catalogo" ? ' class="ativo"' : "") + '>Produtos</a><a href="' + casa + '#como">Como funciona</a><a href="' + casa + '#clientes">Quem atendemos</a><a href="' + casa + '#contato">Contato</a></nav>' +
    '<div class="dir"><a class="fale" href="' + esc(wa(MSG_AJUDA)) + '" target="_blank" rel="noopener" aria-label="Chama a Brinda no WhatsApp">' + ICON_WA + '<span class="t"><small>Ficou na dúvida?</small>Chama a Brinda!</span><span class="tc">Na dúvida?</span></a>' +
    '<button class="btn-orc" id="abrir-orc" type="button" aria-label="Meu orçamento" title="Meu orçamento"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h2.6l2.3 10.8a1.6 1.6 0 0 0 1.6 1.2h8.5a1.6 1.6 0 0 0 1.5-1.2L21 7.5H6"/></svg><span class="n" id="cont">0</span></button>' +
    '<button class="menu-btn" id="menu" type="button" aria-label="Menu">☰</button></div></div></header>';

  $("#rodape").innerHTML =
    '<footer class="site"><div class="wrap"><div class="marca-r"><img src="img/logo.png" alt="Brinda Personalizados" width="1415" height="397"><p>Brindes que fazem a sua marca ser lembrada.</p></div>' +
    '<div class="col"><strong>Contato</strong><a href="' + wa() + '" target="_blank" rel="noopener">' + esc(B.whatsappExibicao) + ' (WhatsApp)</a><a href="mailto:' + B.email + '">' + esc(B.email) + '</a><a href="' + B.instagram + '" target="_blank" rel="noopener">@personalizadosbrinda</a><span>Porto Alegre · RS</span></div>' +
    '<div class="col"><strong>Navegue</strong><a href="catalogo.html">Produtos</a><a href="' + casa + '#como">Como funciona</a><a href="' + casa + '#clientes">Quem atendemos</a><a href="' + casa + '#contato">Contato</a></div>' +
    '<div class="copy">© ' + new Date().getFullYear() + " " + esc(B.nome) + ". Todos os direitos reservados.</div></div></footer>" +
    '<a class="wpp" href="' + wa() + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + ICON_WA.replace('width="18" height="18"', "") + "</a>" +
    '<div class="overlay" id="ov"></div><div class="aviso" id="aviso" role="status"></div>' +
    '<aside class="gaveta" id="gaveta" aria-label="Meu orçamento"><header><h3>Meu orçamento</h3><button class="x" id="fechar-orc" type="button" aria-label="Fechar">✕</button></header>' +
    '<div class="corpo" id="orc-corpo"></div>' +
    '<footer id="orc-rod"><button class="btn btn-bordo" id="enviar-orc" type="button">Solicitar orçamento</button><button class="btn btn-wpp-l" id="contato-wpp" type="button">' + ICON_WA + " Enviar pelo WhatsApp</button></footer></aside>";

  /* ---------- gaveta ---------- */
  function abrirOrc() { renderOrc(); $("#gaveta").classList.add("on"); $("#ov").classList.add("on"); }
  function fechar() { $("#gaveta").classList.remove("on"); $("#ov").classList.remove("on"); }
  $("#abrir-orc").onclick = abrirOrc; $("#fechar-orc").onclick = fechar; $("#ov").onclick = fechar;
  $("#menu").onclick = function () { $("#nav").classList.toggle("on"); };
  $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { $("#nav").classList.remove("on"); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });

  function mini(p) { return p.fotos.length ? '<img src="' + esc(p.fotos[0]) + '" alt="' + esc(p.nome) + '" loading="lazy">' : ""; }

  function renderOrc() {
    var c = $("#orc-corpo"), rod = $("#orc-rod");
    if (!orc.length) {
      c.innerHTML = '<div class="vazio-orc">Seu orçamento está vazio.<br>Escolha produtos no catálogo e clique em “Adicionar ao orçamento”.<br><br><a class="btn btn-bordo btn-sm" href="catalogo.html">Ver catálogo</a></div>';
      rod.style.display = "none"; return;
    }
    rod.style.display = "grid";
    var h = orc.map(function (i, k) {
      var p = porId(i.id), d = detItem(i);
      return '<div class="item-orc"><div class="mini">' + mini(p) + '</div><div><b>' + esc(p.nome) + "</b>" + (d ? '<span class="det">' + esc(d) + "</span>" : "") + '<div class="qtd">Qtd.: <input type="number" min="1" value="' + i.qtd + '" data-q="' + k + '" aria-label="Quantidade"></div></div><button class="rem" type="button" data-r="' + k + '" aria-label="Remover">✕</button></div>';
    }).join("");
    h += '<div class="dados"><h4>Seus dados</h4>' +
      '<div class="campo"><label for="f-nome">Nome *</label><input id="f-nome" autocomplete="name"></div>' +
      '<div class="campo"><label for="f-emp">Empresa</label><input id="f-emp" autocomplete="organization"></div>' +
      '<div class="duas"><div class="campo"><label for="f-tel">WhatsApp / telefone *</label><input id="f-tel" autocomplete="tel" inputmode="tel"></div><div class="campo"><label for="f-mail">E-mail</label><input id="f-mail" type="email" autocomplete="email"></div></div>' +
      '<div class="campo"><label for="f-obs">Observações (prazo, ocasião, logo…)</label><textarea id="f-obs"></textarea></div>' +
      '<div class="isca" aria-hidden="true"><label>Não preencha</label><input id="f-site" tabindex="-1" autocomplete="off"></div></div>';
    c.innerHTML = h;
    $$("[data-q]", c).forEach(function (el) { el.onchange = function () { orc[+el.dataset.q].qtd = Math.max(1, parseInt(el.value, 10) || 1); salvar(); }; });
    $$("[data-r]", c).forEach(function (el) { el.onclick = function () { orc.splice(+el.dataset.r, 1); salvar(); renderOrc(); }; });
  }

  function dados() {
    var v = function (id) { return ($(id) && $(id).value || "").trim(); };
    var d = { nome: v("#f-nome"), empresa: v("#f-emp"), telefone: v("#f-tel"), email: v("#f-mail"), obs: v("#f-obs"), website: v("#f-site") };
    var dig = d.telefone.replace(/\D/g, "");
    if (d.nome.length < 2) { aviso("Informe seu nome"); return null; }
    if (dig.length < 10 || dig.length > 13) { aviso("Informe o telefone com DDD"); return null; }
    return d;
  }
  var linhaItem = function (i) { var d = detItem(i); return "• " + porId(i.id).nome + " — " + i.qtd + " un" + (d ? " (" + d + ")" : ""); };
  var listaTexto = function () { return orc.map(linhaItem).join("\n"); };
  // cor e personalização escolhidas vão junto nas observações do pedido
  function obsCompleta(d) {
    var det = orc.filter(function (i) { return detItem(i); }).map(function (i) { return porId(i.id).nome + ": " + detItem(i); });
    return [d.obs].concat(det.length ? ["Detalhes dos itens: " + det.join("; ")] : []).filter(Boolean).join("\n");
  }
  // registra o orçamento no sistema da Brinda (card automático). Se falhar, o envio por e-mail continua funcionando.
  function registrar(d) {
    if (!B.api) return Promise.resolve({ ok: false, semApi: true });
    var corpo = {
      nome: d.nome, telefone: d.telefone, empresa: d.empresa || undefined, email: d.email || undefined, observacoes: obsCompleta(d) || undefined, website: d.website,
      itens: orc.map(function (i) {
        var p = porId(i.id);
        return { codigo: p.codigo || p.id, nome: p.nome, quantidade: i.qtd, categoria: catDe(p.categoria).nome, fornecedor: /^xbz-/.test(p.id) ? "XBZ" : "Asia Import", foto: p.fotos && p.fotos[0] ? "https://personalizadosbrinda.com/" + p.fotos[0] : undefined };
      })
    };
    var ctl = window.AbortController ? new AbortController() : null;
    var t = ctl ? setTimeout(function () { ctl.abort(); }, 12000) : null;
    return fetch(B.api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); })
      .catch(function () { return { ok: false, rede: true }; })
      .then(function (j) { if (t) clearTimeout(t); return j; });
  }
  var enviando = false;

  // "Enviar pelo WhatsApp": abre o WhatsApp já com a lista de itens, sem exigir cadastro.
  function contatoWpp() {
    var v = function (id) { return ($(id) && $(id).value || "").trim(); };
    var l = ["Olá! Gostaria de solicitar orçamento para os itens:", "", listaTexto()];
    if (v("#f-nome")) l.push("", "Nome: " + v("#f-nome") + (v("#f-emp") ? " (" + v("#f-emp") + ")" : ""));
    if (v("#f-obs")) l.push("Obs.: " + v("#f-obs"));
    window.open(wa(l.join("\n")), "_blank");
  }

  // "Solicitar orçamento": cria o card no sistema (que também envia o e-mail de aviso).
  // Se o sistema estiver fora do ar, abre o e-mail do cliente já preenchido para não perder o pedido.
  function solicitar() {
    if (enviando) return;
    var d = dados(); if (!d) return;
    var btn = $("#enviar-orc"), rot = btn.textContent;
    enviando = true; btn.disabled = true; btn.textContent = "Enviando…";
    registrar(d).then(function (r) {
      enviando = false; btn.disabled = false; btn.textContent = rot;
      if (!r.ok && (r.status === 400 || r.status === 429)) { aviso(r.erro || "Não foi possível enviar. Tente novamente."); return; }
      if (r.ok && r.numero) {
        var n = r.numero;
        orc = []; salvar();
        $("#orc-corpo").innerHTML = '<div class="vazio-orc"><b class="g" style="font-size:20px;color:var(--bordo)">Orçamento nº ' + esc(n) + ' enviado!</b><br><br>Recebemos o seu pedido e vamos retornar em breve com os valores e prazos.<br><br>' +
          '<a class="btn btn-verde btn-sm" href="' + esc(wa("Olá! Acabei de solicitar o orçamento nº " + n + " pelo site.")) + '" target="_blank" rel="noopener">Falar agora pelo WhatsApp</a> ' +
          '<a class="btn btn-linha btn-sm" href="catalogo.html">Voltar ao catálogo</a></div>';
        $("#orc-rod").style.display = "none";
        return;
      }
      aviso("Não conseguimos registrar agora. Abrimos o seu e-mail para você enviar o pedido.");
      var corpo = ["Olá! Gostaria de solicitar orçamento para os itens:", "", listaTexto(), "", "Nome: " + d.nome, d.empresa ? "Empresa: " + d.empresa : "", "Telefone: " + d.telefone, d.email ? "E-mail: " + d.email : "", d.obs ? "Obs.: " + d.obs : ""].filter(function (x, k, a) { return x !== "" || a[k - 1] !== ""; }).join("\n");
      location.href = "mailto:" + B.email + "?subject=" + encodeURIComponent("Solicitação de orçamento") + "&body=" + encodeURIComponent(corpo);
    });
  }
  $("#enviar-orc").onclick = solicitar;
  $("#contato-wpp").onclick = contatoWpp;
  function atualizar() { $("#cont").textContent = orc.length; }
  atualizar();

  /* ---------- animações de entrada ao rolar ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }) : null;
  function revelar(raiz) {
    $$(".rv:not(.in)", raiz).forEach(function (el, i) {
      if (!el.style.getPropertyValue("--d") && /\bprod\b/.test(el.className)) el.style.setProperty("--d", (i % 4) * 0.06 + "s");
      if (io) io.observe(el); else el.classList.add("in");
    });
  }

  /* ---------- cartões de produto ---------- */
  function bolinhas(p, max) {
    var c = p.cores || []; if (!c.length) return "";
    var h = c.slice(0, max || 99).map(function (x) { return '<i style="background:' + esc(x.hex) + '" title="' + esc(cap(x.nome)) + '"></i>'; }).join("");
    if (max && c.length > max) h += "<em>+" + (c.length - max) + "</em>";
    return '<div class="cores">' + h + "</div>";
  }
  function cardProd(p) {
    var l = linkProd(p);
    return '<article class="prod rv"><a class="foto" href="' + l + '">' + mini(p) + '</a><span class="cat-nome">' + esc(catDe(p.categoria).nome || "") + '</span><h3><a href="' + l + '">' + esc(p.nome) + "</a></h3>" + bolinhas(p, 8) + '<button class="btn btn-bordo" type="button" data-add="' + p.id + '">Adicionar ao orçamento</button></article>';
  }
  function ligar(raiz) {
    revelar(raiz);
    $$("[data-add]", raiz).forEach(function (b) { b.onclick = function () { adicionar(b.dataset.add); }; });
  }

  /* ---------- chamada "Chama a Brinda" (início, catálogo e produto) ---------- */
  // faixa simples: 3 fotos de produtos + pergunta + botão
  var FOTOS_CHAMA = ["xbz-18678", "cj410", "mc276"].map(function (id) { var p = PRODS.find(function (x) { return x.id === id; }); return p && p.fotos[0]; }).filter(Boolean);
  function chamaBrinda(extra) {
    return '<aside class="chama' + (extra ? " " + extra : "") + '">' +
      '<div class="ch-fotos" aria-hidden="true">' + FOTOS_CHAMA.map(function (f) { return '<img src="' + esc(f) + '" alt="" loading="lazy">'; }).join("") + '<span>+' + Math.floor(PRODS.length / 10) * 10 + "</span></div>" +
      '<p><strong>Ainda não sabe o que escolher?</strong> Conte a ocasião e nós sugerimos.</p>' +
      '<a class="ch-btn" href="' + esc(wa(MSG_AJUDA)) + '" target="_blank" rel="noopener">' + ICON_WA + " Chama a Brinda!</a></aside>";
  }
  $$("[data-chama]").forEach(function (el) { el.outerHTML = chamaBrinda(el.dataset.chama); });

  /* ---------- home ---------- */
  var mp = $("#mais-pedidos");
  if (mp) {
    mp.innerHTML = mp.dataset.ids.split(",").map(porId).filter(Boolean).map(function (p, k) {
      var c = p.cores || [];
      return '<a class="mp card rv" style="--d:' + (k * 0.06) + 's" href="' + linkProd(p) + '">' + mini(p) + "<b>" + esc(p.nome) + '</b><span class="linha"><span class="bolas">' + c.slice(0, 4).map(function (x) { return '<i style="background:' + esc(x.hex) + '"></i>'; }).join("") + "</span><small>" + c.length + (c.length === 1 ? " cor" : " cores") + '</small><span class="orcar">Orçar →</span></span></a>';
    }).join("");
  }
  var fx = $("#faixa");
  if (fx) {
    // cada segmento leva ao catálogo filtrado pelo nicho correspondente
    var nichos = [["Empresas e indústrias", "industria"], ["Escritórios de advocacia e contabilidade", "escritorio"], ["RH e onboarding", "escritorio"], ["Academias e esportes", "esportes"], ["Saúde, clínicas e estética", "saude-beleza"], ["Agências e eventos", "eventos"], ["Restaurantes, bares e vinícolas", "gastronomia"], ["Construtoras e agro", "industria"], ["Turismo e hotelaria", "turismo"], ["Marcas sustentáveis", "sustentavel"], ["Casamentos e aniversários", "eventos"]];
    fx.innerHTML = nichos.concat(nichos).map(function (n, i) { return '<a href="catalogo.html#' + n[1] + '"' + (i >= nichos.length ? ' tabindex="-1" aria-hidden="true"' : "") + ">" + esc(n[0]) + "</a>"; }).join("");
  }
  var cb = $("#cta-briefing");
  if (cb) { cb.href = wa("Olá! Quero enviar um briefing para a Brinda:\n\nOcasião: \nPúblico: \nQuantidade: \nPrazo: \nIdeias ou referências: "); cb.target = "_blank"; cb.rel = "noopener"; }
  var cw = $("#cta-wpp");
  if (cw) { cw.href = wa("Olá! Vim pelo site da Brinda e gostaria de falar com vocês."); cw.target = "_blank"; cw.rel = "noopener"; }

  /* ---------- catálogo ---------- */
  var FAMILIAS = [
    ["Preto", "#151515", /^(preto|grafite|chumbo)/], ["Branco", "#ffffff", /^(branco|cru|creme|transparente)/], ["Cinza", "#8a8d90", /^(cinza|prata|inox)/],
    ["Azul", "#1f5fbf", /^azul/], ["Verde", "#2e9a5a", /^(verde|oliva)/], ["Vermelho", "#d32f2f", /^(vermelho|vinho)/],
    ["Amarelo", "#f2c230", /^(amarelo|dourado)/], ["Laranja", "#f08a24", /^laranja/], ["Rosa", "#f06aa7", /^(rosa|pink|p[eê]ssego)/],
    ["Roxo", "#7b4bb7", /^(roxo|lil[aá]s)/], ["Marrom", "#8a5a3c", /^(marrom|madeira|bambu|kraft|bege|bronze|champagne)/]
  ];
  var familiaDe = function (nome) { var n = String(nome).toLowerCase(); for (var i = 0; i < FAMILIAS.length; i++) if (FAMILIAS[i][2].test(n)) return FAMILIAS[i][0]; return ""; };
  var temFamilia = function (p, f) { return (p.cores || []).some(function (c) { return familiaDe(c.nome) === f; }); };

  var lista = $("#lista");
  var pedido = new URLSearchParams(location.search).get("p");
  var prodPg = pedido && (porSlug(pedido) || porId(pedido));
  if (lista && prodPg) paginaProduto(prodPg);
  else if (lista) catalogo();

  function catalogo() {
    $("#pg-produto").hidden = true;
    // endereço: catalogo.html#categoria, #nicho ou #categoria+nicho (links antigos continuam funcionando)
    var NICHOS = window.NICHOS || [], ANTIGAS = { bar: "vinho", squeezes: "garrafas", acessorios: "beleza", casa: "termicas", sustentaveis: "sustentavel" };
    var nichoDe = function (id) { return NICHOS.filter(function (n) { return n.id === id; })[0] || {}; };
    var atual = "todos", nicho = "", busca = "", cor = "", ordem = "pedidos", mostrar = 24;
    decodeURIComponent(location.hash.slice(1) || new URLSearchParams(location.search).get("cat") || "").split("+").forEach(function (x) {
      x = ANTIGAS[x] || x;
      if (catDe(x).id) atual = x; else if (nichoDe(x).id) nicho = x;
    });
    var itens = [{ id: "todos", nome: "Todos" }].concat(CATS);
    $("#filtro-cores").innerHTML = FAMILIAS.map(function (f) { return '<button type="button" data-cor="' + f[0] + '" title="' + f[0] + '" aria-label="' + f[0] + '" style="background:' + f[1] + '"></button>'; }).join("");
    $$("#filtro-cores button").forEach(function (b) { b.onclick = function () { cor = cor === b.dataset.cor ? "" : b.dataset.cor; mostrar = 24; render(); }; });
    $("#limpar-cor").onclick = function () { cor = ""; render(); };
    $("#busca").oninput = function () { busca = this.value; mostrar = 24; render(); };
    $("#ordem").onchange = function () { ordem = this.value; render(); };
    $("#mais-btn").onclick = function () { mostrar += 24; render(); };
    $("#achou-link").href = wa("Olá! Não encontrei no catálogo o que procuro. Preciso de: ");
    // categorias: lista na coluna da esquerda (computador) e campo de seleção (celular)
    var endereco = function () { var h = [atual === "todos" ? "" : atual, nicho].filter(Boolean).join("+"); history.replaceState(null, "", h ? "#" + h : location.pathname); };
    var escolher = function (id) { atual = id; mostrar = 24; endereco(); render(); };
    var escolherNicho = function (id) { nicho = id === nicho ? "" : id; mostrar = 24; endereco(); render(); };
    $("#sel-nicho").innerHTML = '<option value="">Todos</option>' + NICHOS.map(function (n) { return '<option value="' + n.id + '">' + esc(n.nome) + "</option>"; }).join("");
    $("#sel-nicho").onchange = function () { nicho = ""; escolherNicho(this.value); };
    $("#sel-cat").innerHTML = itens.map(function (c) { return '<option value="' + c.id + '">' + esc(c.id === "todos" ? "Todas" : c.nome) + "</option>"; }).join("");
    $("#sel-cat").onchange = function () { escolher(this.value); };
    function render() {
      $("#lista-cat").innerHTML = itens.map(function (c) { return '<button type="button" data-c="' + c.id + '" class="' + (c.id === atual ? "on" : "") + '">' + esc(c.id === "todos" ? "Todos os produtos" : c.nome) + "</button>"; }).join("");
      $$("#lista-cat [data-c]").forEach(function (b) { b.onclick = function () { escolher(b.dataset.c); }; });
      $("#sel-cat").value = atual;
      $("#lista-nicho").innerHTML = NICHOS.map(function (n) { return '<button type="button" data-n="' + n.id + '" class="' + (n.id === nicho ? "on" : "") + '" aria-pressed="' + (n.id === nicho) + '">' + esc(n.nome) + "</button>"; }).join("");
      $$("#lista-nicho [data-n]").forEach(function (b) { b.onclick = function () { escolherNicho(b.dataset.n); }; });
      $("#sel-nicho").value = nicho;
      $$("#filtro-cores button").forEach(function (b) { b.classList.toggle("on", b.dataset.cor === cor); });
      $("#limpar-cor").hidden = !cor;
      var q = slugar(busca).replace(/-/g, " ");
      var r = PRODS.filter(function (p) {
        return (atual === "todos" || p.categoria === atual) && (!nicho || (p.nichos || []).indexOf(nicho) > -1) && (!cor || temFamilia(p, cor)) && (!q || slugar(p.nome + " " + (p.descricao || "")).replace(/-/g, " ").indexOf(q) > -1);
      });
      if (ordem === "nome") r = r.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, "pt-BR"); });
      else r = r.filter(function (p) { return p.destaque; }).concat(r.filter(function (p) { return !p.destaque; }));
      $("#total").textContent = r.length + (r.length === 1 ? " produto" : " produtos");
      lista.innerHTML = r.length ? r.slice(0, mostrar).map(function (p, i) { return (i === 6 ? chamaBrinda("na-lista") : "") + cardProd(p); }).join("") + (Math.min(r.length, mostrar) <= 6 ? chamaBrinda("na-lista") : "") : '<div class="vazio">Nenhum produto encontrado. Não achou o que procura? <a href="' + wa("Olá! Não encontrei no catálogo o que procuro.") + '" target="_blank" rel="noopener">Fale conosco</a>.</div>';
      $("#mais-btn").parentNode.hidden = r.length <= mostrar;
      ligar(lista);
      var ct = catDe(atual), ni = nichoDe(nicho), tit = [ct.nome, ni.nome].filter(Boolean).join(" · ");
      $("#titulo-cat").textContent = tit || "Catálogo de brindes";
      $("#migalha-atual").textContent = tit || "Catálogo";
    }
    render();
  }

  function paginaProduto(p) {
    var OPC_PERS = ["Logo", "Nome", "Iniciais", "Frase", "Outra arte", "Ainda não sei"];
    $("#pg-catalogo").hidden = true;
    var pg = $("#pg-produto"); pg.hidden = false;
    var ct = catDe(p.categoria), cores = p.cores || [], foto = 0, corSel = cores.length === 1 ? cap(cores[0].nome) : "";
    document.title = p.nome + " | Brinda Personalizados";
    var rel = PRODS.filter(function (x) { return x.categoria === p.categoria && x.id !== p.id; }).slice(0, 4);
    pg.innerHTML =
      '<section class="wrap pg-prod"><p class="migalha"><a href="index.html">Início</a> / <a href="catalogo.html#' + esc(ct.id || "") + '">' + esc(ct.nome || "Catálogo") + "</a> / " + esc(p.nome) + "</p>" +
      '<div class="pg-grid"><div class="galeria"><div class="principal">' + (p.fotos.length ? '<img id="foto-p" src="' + esc(p.fotos[0]) + '" alt="' + esc(p.nome) + '">' : "") + "</div>" +
      (p.fotos.length > 1 ? '<div class="thumbs">' + p.fotos.map(function (f, i) { return '<button type="button" data-t="' + i + '" class="' + (i ? "" : "on") + '" aria-label="Ver foto ' + (i + 1) + '"><img src="' + esc(f) + '" alt="" loading="lazy"></button>'; }).join("") + "</div>" : "") + "</div>" +
      '<div class="info-prod"><span class="cat-l">' + esc(ct.nome || "") + "</span><h1>" + esc(p.nome) + '</h1><p class="desc">' + esc(p.descricao || "") + "</p>" +
      (cores.length ? '<h2>Cor: <span id="cor-n">' + esc(corSel || "escolha uma cor") + '</span></h2><div class="cor-pick">' + cores.map(function (c) { var n = cap(c.nome); return '<button type="button" data-cor="' + esc(n) + '" title="' + esc(n) + '" aria-label="' + esc(n) + '" class="' + (n === corSel ? "on" : "") + '"><i style="background:' + esc(c.hex) + '"></i></button>'; }).join("") + "</div>" : "") +
      '<div class="escolhas"><label class="q">Quantidade<input type="number" id="qtd-p" value="100" min="1"></label>' +
      '</div><fieldset class="o-que"><legend>O que você quer personalizar?</legend><div>' + OPC_PERS.map(function (o) { return '<button type="button" aria-pressed="false" data-pers="' + o + '">' + o + "</button>"; }).join("") + '</div><small>Pode marcar mais de uma opção. A técnica de personalização é definida conforme o produto, a quantidade e o prazo.</small></fieldset>' +
      '<div class="botoes"><button class="btn btn-bordo" type="button" id="add-p">Adicionar ao orçamento</button><a class="btn btn-wpp-l" target="_blank" rel="noopener" href="' + esc(wa("Olá! Tenho uma dúvida sobre o produto " + p.nome + ": " + location.origin + location.pathname.replace(/[^/]*$/, "") + "p/" + p.slug + ".html")) + '">' + ICON_WA + " Tirar dúvida no WhatsApp</a></div>" +
      '<div class="copiar"><button class="btn-link" type="button" id="mlink">Copiar link do produto</button></div></div></div></section>' +
      (rel.length ? '<section class="combina"><div class="wrap"><h2>Combina com</h2><div class="grade">' + rel.map(function (x) { return '<a href="' + linkProd(x) + '">' + mini(x) + "<b>" + esc(x.nome) + "</b></a>"; }).join("") + "</div></div></section>" : "");
    $$("[data-t]", pg).forEach(function (t) {
      t.onclick = function () { foto = +t.dataset.t; $("#foto-p").src = p.fotos[foto]; $$("[data-t]", pg).forEach(function (o) { o.classList.toggle("on", o === t); }); };
    });
    $$(".cor-pick button", pg).forEach(function (b) {
      b.onclick = function () { corSel = b.dataset.cor; $("#cor-n").textContent = corSel; $$(".cor-pick button", pg).forEach(function (o) { o.classList.toggle("on", o === b); }); };
    });
    var pers = [];
    $$("[data-pers]", pg).forEach(function (b) {
      b.onclick = function () {
        var o = b.dataset.pers, i = pers.indexOf(o);
        if (o === "Ainda não sei") pers = i > -1 ? [] : [o];
        else { pers = pers.filter(function (x) { return x !== "Ainda não sei"; }); if (pers.indexOf(o) > -1) pers.splice(pers.indexOf(o), 1); else pers.push(o); }
        $$("[data-pers]", pg).forEach(function (x) { var on = pers.indexOf(x.dataset.pers) > -1; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
      };
    });
    $("#add-p").onclick = function () {
      adicionar(p.id, { qtd: Math.max(1, parseInt($("#qtd-p").value, 10) || 100), cor: corSel, obs: pers.length ? "personalizar: " + pers.join(", ") : "", abrir: true });
    };
    var url = location.origin + location.pathname.replace(/[^/]*$/, "") + "p/" + p.slug + ".html";
    $("#mlink").onclick = function () {
      var b = this, ok = function () { b.textContent = "Link copiado!"; setTimeout(function () { b.textContent = "Copiar link do produto"; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { window.prompt("Copie o link:", url); });
      else window.prompt("Copie o link:", url);
    };
    window.scrollTo(0, 0);
  }

  revelar(document);
})();
