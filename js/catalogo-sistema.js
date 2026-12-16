/* Catálogo vindo do sistema da Brinda: lista de categorias e nichos, categoria e nichos de cada produto,
   "Mais pedidos" e o que aparece no site. Só organização: o sistema não entrega fotos, custos nem fornecedores.
   Plano B: se o sistema estiver fora do ar, vale a última cópia guardada neste aparelho e, na falta dela,
   a organização que já está nos arquivos do site (produtos.js e organizacao.js). Nada quebra. */
(function () {
  var URL = "https://brindapersonalizados.lovable.app/api/public/catalogo-site", CHAVE = "brinda-catalogo-sistema-v2";
  var norm = function (c) { return String(c == null ? "" : c).toLowerCase().trim().replace(/\s+/g, " "); };
  var PRODS = window.PRODUTOS || [];
  var porCodigo = {}; PRODS.forEach(function (p) { if (p.codigo != null) porCodigo[norm(p.codigo)] = p; });
  var fotoDe = function (p) { return (p.fotos && p.fotos[0]) || p.foto || ""; };

  /* troca o conteúdo da lista sem trocar o objeto, para quem já guardou a referência continuar certo */
  function trocar(lista, novos) { lista.length = 0; novos.forEach(function (x) { lista.push(x); }); }

  function aplicar(d) {
    if (!d || d.versao < 2 || !d.produtos || !d.produtos.length || !d.categorias || !d.categorias.length) return false;
    var cats = d.categorias.map(function (c) {
      var capa = c.capa_codigo ? porCodigo[norm(c.capa_codigo)] : null;
      return { id: c.id, nome: c.nome, foto: (capa && fotoDe(capa)) || c.foto || "" };
    });
    trocar(window.CATEGORIAS = window.CATEGORIAS || [], cats);
    trocar(window.NICHOS = window.NICHOS || [], (d.nichos || []).map(function (n) { return { id: n.id, nome: n.nome, desc: n.desc || "" }; }));
    var temCat = {}; cats.forEach(function (c) { temCat[c.id] = 1; });
    var fav = [], ocultos = {};
    d.produtos.forEach(function (x) {
      var p = porCodigo[norm(x.codigo)];
      if (!p) return;
      p.categoria = x.categoria && temCat[x.categoria] ? x.categoria : "";
      p.categorias = (x.categorias || []).filter(function (s) { return temCat[s]; });
      p.nichos = x.nichos || [];
      if (x.favorito != null) fav.push([x.favorito, p.id]);
      if (x.visivel === false) ocultos[p.id] = 1;
    });
    if (fav.length) window.FAVORITOS = fav.sort(function (a, b) { return a[0] - b[0]; }).map(function (f) { return f[1]; }).filter(function (id) { return !ocultos[id]; });
    for (var i = PRODS.length - 1; i >= 0; i--) if (ocultos[PRODS[i].id]) PRODS.splice(i, 1);
    return true;
  }

  var assinatura = function (d) { return JSON.stringify([d.categorias, d.nichos, d.produtos]); };
  var guardado = null;
  try { guardado = JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) {}
  var aplicado = guardado && aplicar(guardado) ? assinatura(guardado) : "";

  /* busca a versão nova em segundo plano; se mudou, guarda e recarrega uma única vez */
  if (!window.fetch) return;
  var ctl = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
  fetch(URL, { signal: ctl ? ctl.signal : undefined, cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    clearTimeout(t);
    if (!d || d.versao < 2 || !d.produtos || !d.produtos.length || !d.categorias || !d.categorias.length) return;
    var nova = assinatura(d);
    try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {}
    if (nova !== aplicado) {
      var ja = ""; try { ja = sessionStorage.getItem("brinda-catalogo-recarregou") || ""; } catch (e) {}
      if (ja !== nova) { try { sessionStorage.setItem("brinda-catalogo-recarregou", nova); } catch (e) {} location.reload(); }
    }
  }).catch(function () { clearTimeout(t); });
})();
