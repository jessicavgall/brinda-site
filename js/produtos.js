/*
  CATÁLOGO DA BRINDA
  ------------------
  Para cadastrar um produto, copie um bloco da lista PRODUTOS e preencha:
    id         identificador único (sem espaços)
    nome       nome do produto
    categoria  um dos "id" da lista CATEGORIAS abaixo (tipo de produto)
    nichos     lista de "id" da lista NICHOS abaixo (para quem o produto serve)
    descricao  texto curto
    foto       caminho da imagem, ex.: "img/caneca-ceramica.jpg" (deixe "" para usar o ícone da categoria)
    personalizacao  formas de personalização disponíveis
    destaque   true para aparecer na página inicial
  Não existe preço: o cliente apenas solicita orçamento.
*/
/* CATEGORIAS: tipo de produto. "foto" é a imagem usada nos atalhos (pode trocar). */
window.CATEGORIAS = [
  { id: "garrafas",  nome: "Garrafas e Squeezes", foto: "img/garrafa-termica-1l-1.jpg" },
  { id: "canecas",   nome: "Canecas, Copos e Taças", foto: "img/caneca-termica-400-ml-1.jpg" },
  { id: "canetas",   nome: "Canetas", foto: "img/caneta-metal-1.jpg" },
  { id: "cadernos",  nome: "Cadernos e Blocos", foto: "img/caderneta-couro-sintetico-1.jpg" },
  { id: "kits",      nome: "Kits Escritório", foto: "img/kit-escritorio-caderno-caneca-e-caneta-metalica-2-1.jpg" },
  { id: "mochilas",  nome: "Mochilas", foto: "img/mochila-para-notebook-em-poliester-300d-1.jpg" },
  { id: "sacolas",   nome: "Sacolas e Ecobags", foto: "img/sacola-em-algodao-140g-m-42x38cm-1.jpg" },
  { id: "termicas",  nome: "Bolsas Térmicas e Marmitas", foto: "img/bolsa-termica-6l-1.jpg" },
  { id: "viagem",    nome: "Viagem e Nécessaires", foto: "img/necessaire-couro-sintetico-1.jpg" },
  { id: "vinho",     nome: "Vinho", foto: "img/kit-vinho-4-pecas-caixa-de-madeira-1.jpg" },
  { id: "churrasco", nome: "Churrasco", foto: "img/kit-churrasco-3-pecas-com-faca-de-8-polegadas-e-pegador-1.jpg" },
  { id: "queijos",   nome: "Queijos e Drinks", foto: "img/kit-queijo-6-pecas-com-tabua-de-bambu-1.jpg" },
  { id: "beleza",    nome: "Beleza e Cuidados", foto: "img/kit-manicure-16-pecas-em-estojo-envelope-1.jpg" },
  { id: "utilidades",nome: "Utilidades", foto: "img/kit-ferramentas-9-pecas-1.jpg" }
];

/* NICHOS: para quem o produto serve. Um produto pode ter vários nichos (campo "nichos"). */
window.NICHOS = [
  { id: "saude-beleza",nome: "Saúde e Beleza", desc: "Clínicas, estética e salões" },
  { id: "esportes",  nome: "Academias e Esportes", desc: "Academias, assessorias e corridas" },
  { id: "escritorio",nome: "Escritório e RH", desc: "Onboarding, endomarketing e equipes" },
  { id: "eventos",   nome: "Eventos e Feiras", desc: "Grande quantidade e bom custo" },
  { id: "gastronomia",nome: "Restaurantes, Bares e Vinícolas", desc: "Vinho, queijo, drinks e churrasco" },
  { id: "industria", nome: "Indústria, Obras e Agro", desc: "Equipes de campo e de fábrica" },
  { id: "turismo",   nome: "Turismo e Viagem", desc: "Agências, hotéis e eventos fora" },
  { id: "sustentavel",nome: "Sustentável", desc: "Bambu, kraft, juta e reciclados" }
];

window.PRODUTOS = [
  {"id":"cj325","codigo":"CJ325","nome":"Kit Escritório Caderno, Caneca e Caneta Metálica","categoria":"kits","nichos":["escritorio","sustentavel"],"descricao":"Kit completo para o dia a dia no escritório, com detalhes em bambu: caderno A5 de 80 folhas pautadas, caneca de cerâmica de 550 ml, porta-copos e caneta metálica. Vem em caixa presenteável.","personalizacao":["Sob consulta"],"destaque":true,"cores":[{"nome":"Preto","hex":"#000"}],"fotos":["img/kit-escritorio-caderno-caneca-e-caneta-metalica-1.jpg","img/kit-escritorio-caderno-caneca-e-caneta-metalica-2.jpg","img/kit-escritorio-caderno-caneca-e-caneta-metalica-3.jpg","img/kit-escritorio-caderno-caneca-e-caneta-metalica-4.jpg"]},
  {"id":"cj410","codigo":"CJ410","nome":"Kit Escritório Caderno, Caneca e Caneta Metálica","categoria":"kits","nichos":["escritorio"],"descricao":"Kit clássico para presentear: caderno A5 de capa dura com 80 folhas pautadas, marcador e elástico, caneca de cerâmica de 350 ml e caneta metálica. Vem em caixa presenteável.","personalizacao":["Sob consulta"],"destaque":true,"cores":[{"nome":"Preto","hex":"#000"}],"fotos":["img/kit-escritorio-caderno-caneca-e-caneta-metalica-2-1.jpg","img/kit-escritorio-caderno-caneca-e-caneta-metalica-2-2.jpg","img/kit-escritorio-caderno-caneca-e-caneta-metalica-2-3.jpg","img/kit-escritorio-caderno-caneca-e-caneta-metalica-2-4.jpg"]}
];
