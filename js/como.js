/* "Como funciona": a Garrafa Térmica 1L passa pelas 5 etapas conforme a rolagem */
(function () {
  var sec = document.getElementById("como");
  if (!sec) return;
  var palco = sec.querySelector(".palco");
  var $ = function (s) { return sec.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(sec.querySelectorAll(s)); };
  var CORES = [
    { nome: "Preto", hex: "#151515", img: "preto" },
    { nome: "Azul", hex: "#1E2A4A", img: "azul" },
    { nome: "Verde", hex: "#4F6B57", img: "verde" },
    { nome: "Bronze", hex: "#C9918B", img: "bronze" },
    { nome: "Branco", hex: "#F1F1F1", img: "branco" }
  ];
  var FUNDOS = ["#F3E6E4", "#F3E6E4", "#F8F5F1", "#DCE9EE", "#F3E6E4"];
  var st = { etapa: 0, cor: CORES[0], qtd: 100, marca: "", logo: null, aprovado: false };
  var cab = function () { return parseInt(getComputedStyle(document.documentElement).getPropertyValue("--cab"), 10) || 76; };

  /* etapa atual */
  function etapa(e) {
    if (e === st.etapa && sec.classList.contains("e" + e)) return;
    st.etapa = e;
    for (var i = 0; i < 5; i++) sec.classList.toggle("e" + i, i === e);
    $$(".passo").forEach(function (el, i) { el.classList.toggle("on", i === e); el.classList.toggle("antes", i < e); });
    $$(".acao").forEach(function (el, i) { el.classList.toggle("on", i === e); });
    $$(".abas button").forEach(function (b, i) { b.classList.toggle("on", i === e); });
    $("#disco").style.background = FUNDOS[e];
    var aba = $$(".abas button")[e];
    if (aba && aba.parentNode.scrollWidth > aba.parentNode.clientWidth) aba.parentNode.scrollTo({ left: aba.offsetLeft - 16, behavior: "smooth" });
  }
  var raf = null;
  function rolar() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = null;
      var r = sec.getBoundingClientRect();
      var total = Math.max(1, sec.offsetHeight - palco.offsetHeight);
      var t = Math.min(Math.max((cab() - r.top) / total, 0), 1);
      var p = t * 4;
      sec.style.setProperty("--p", p.toFixed(3));
      etapa(Math.min(4, Math.round(p)));
    });
  }
  window.addEventListener("scroll", rolar, { passive: true });
  window.addEventListener("resize", rolar);
  rolar();
  $$(".abas button").forEach(function (b) {
    b.onclick = function () {
      var i = +b.dataset.ir, total = sec.offsetHeight - palco.offsetHeight;
      var topo = sec.getBoundingClientRect().top + window.scrollY - cab();
      window.scrollTo({ top: topo + (total * i) / 4 + 2, behavior: "smooth" });
    };
  });

  /* cor e quantidade */
  function pintar() {
    var c = st.cor, src = "img/como/garrafa-" + c.img + ".webp";
    $$(".fant").forEach(function (f) { f.src = src; });
    var g = $("#garrafa"); g.src = src; g.alt = "Garrafa Térmica 1L, cor " + c.nome;
    sec.classList.toggle("branca", c.nome === "Branco");
    $$(".cor-nome").forEach(function (s) { s.textContent = c.nome; });
    $$(".qtd-n").forEach(function (s) { s.textContent = st.qtd; });
    $$("#cores-op button").forEach(function (b) { b.classList.toggle("on", b.dataset.c === c.nome); });
    $$("#qtds button").forEach(function (b) { b.classList.toggle("on", +b.dataset.q === st.qtd); });
  }
  $("#cores-op").innerHTML = CORES.map(function (c) { return '<button type="button" data-c="' + c.nome + '" aria-label="Cor ' + c.nome + '" title="' + c.nome + '"><i style="background:' + c.hex + '"></i></button>'; }).join("");
  $("#qtds").innerHTML = [50, 100, 200, 500].map(function (q) { return '<button type="button" data-q="' + q + '">' + q + "</button>"; }).join("");
  $$("#cores-op button").forEach(function (b) { b.onclick = function () { st.cor = CORES.filter(function (c) { return c.nome === b.dataset.c; })[0]; pintar(); }; });
  $$("#qtds button").forEach(function (b) { b.onclick = function () { st.qtd = +b.dataset.q; pintar(); }; });
  // pré-carrega as outras cores
  CORES.forEach(function (c) { var i = new Image(); i.src = "img/como/garrafa-" + c.img + ".webp"; });

  /* prova virtual: nome ou logo (a logo fica só no navegador, nada é enviado) */
  function marca() {
    var nome = st.marca.trim() || "Sua marca";
    var gv = $("#gravacao");
    gv.textContent = nome;
    gv.style.fontSize = Math.min(4.2, 46 / (nome.length * 1.05)).toFixed(2) + "cqw"; // nomes longos diminuem para caber na garrafa
    sec.classList.toggle("tem-logo", !!st.logo);
    if (st.logo) $("#logo-grav").src = st.logo;
    // a logo preenche a área de gravação; logos mais largas que altas giram e acompanham a garrafa, como o nome
    $("#logo-grav").onload = function () {
      var r = this.naturalWidth / Math.max(1, this.naturalHeight), deitada = r >= 1.25;
      this.style.setProperty("--gira", deitada ? "-90deg" : "0deg");
      this.style.width = (deitada ? Math.min(44, 11 * r) : Math.min(11, 44 * r)).toFixed(2) + "cqw";
    };
    $("#resumo-marca").textContent = st.logo ? "logo enviada" : nome;
    var a = $("#aprovar"); a.classList.toggle("ok", st.aprovado); a.textContent = st.aprovado ? "Mockup aprovado ✓" : "Aprovar mockup";
  }
  $("#marca-in").oninput = function () { st.marca = this.value; st.aprovado = false; marca(); };
  $("#logo-in").onchange = function () {
    var f = this.files && this.files[0]; if (!f) return;
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () { st.logo = recorta(img) || url; st.aprovado = false; marca(); };
    img.src = url;
  };
  // corta a margem transparente (ou branca) da logo, para ela aparecer grande na garrafa
  function recorta(img) {
    try {
      var k = Math.min(1, 800 / Math.max(img.naturalWidth, img.naturalHeight));
      var w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      var x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h);
      var d = x.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (var y = 0; y < h; y++) for (var i = 0; i < w; i++) {
        var o = (y * w + i) * 4;
        if (d[o + 3] > 20 && !(d[o] > 240 && d[o + 1] > 240 && d[o + 2] > 240)) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      if (x1 < 0) return null;
      var cw = x1 - x0 + 1, ch = y1 - y0 + 1, s = document.createElement("canvas"); s.width = cw; s.height = ch;
      s.getContext("2d").drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch);
      return s.toDataURL("image/png");
    } catch (e) { return null; }
  }
  $("#aprovar").onclick = function () { st.aprovado = !st.aprovado; marca(); };

  /* "Quero orçar a minha": coloca a garrafa no orçamento com a cor e a quantidade escolhidas */
  $("#orcar-garrafa").onclick = function () {
    if (!window.BrindaOrc) { location.href = "catalogo.html"; return; }
    var obs = st.marca.trim() ? "Personalização: " + st.marca.trim() : (st.logo ? "Personalização: tenho a logo para enviar" : "");
    window.BrindaOrc.adicionar("xbz-18678", { qtd: st.qtd, cor: st.cor.nome, obs: obs, abrir: true });
  };

  pintar(); marca(); etapa(0);
})();
