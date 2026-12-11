/* Organização dos produtos feita pela página "Organizar produtos" (tools/organizar.js).
   ORGANIZACAO: categoria e nichos escolhidos por produto (só o que difere do cadastro).
   FAVORITOS: produtos da seção "Mais pedidos" do início, na ordem. Não precisa editar à mão. */
window.ORGANIZACAO = {};
window.FAVORITOS = ["xbz-07806","ne107","bac008","ga7650","xbz-09197","xbz-06024","xbz-07443","xbz-09384","xbz-03222g","xbz-06221"];
(function () {
  var o = window.ORGANIZACAO || {};
  (window.PRODUTOS || []).forEach(function (p) {
    var x = o[p.id];
    if (!x) return;
    if (x.categoria) p.categoria = x.categoria;
    if (x.nichos) p.nichos = x.nichos;
  });
})();
