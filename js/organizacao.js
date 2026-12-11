/* Organização dos produtos feita pela página "Organizar produtos" (tools/organizar.js).
   ORGANIZACAO: categoria e nichos escolhidos por produto (só o que difere do cadastro).
   FAVORITOS: produtos da seção "Mais pedidos" do início, na ordem. Não precisa editar à mão. */
window.ORGANIZACAO = {};
window.FAVORITOS = ["xbz-18678", "xbz-09073", "xbz-09188", "mc276"];
(function () {
  var o = window.ORGANIZACAO || {};
  (window.PRODUTOS || []).forEach(function (p) {
    var x = o[p.id];
    if (!x) return;
    if (x.categoria) p.categoria = x.categoria;
    if (x.nichos) p.nichos = x.nichos;
  });
})();
