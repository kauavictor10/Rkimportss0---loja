// =====================================================================
// RK Imports — DADOS DA LOJA (edite aqui)
//
// Tudo o que aparece no site sai deste arquivo: preços, disponibilidade,
// cores, imagens e contatos. Dá para editar pelo próprio GitHub, inclusive
// pelo celular (abra o arquivo › ícone de lápis › salve com "Commit").
//
// Campos de cada produto:
//   id            endereço da página do produto (sem espaço, sem acento)
//   modelo        nome exibido
//   geracao       13, 14, 15, 16, 17 ou 18 (usado no filtro)
//   categoria     'lacrados' | 'seminovos' | 'outros'
//   armazenamento '128 GB', '256 GB'… ou null quando ainda não confirmado
//   preco         número em reais (ex.: 3799 ou 7899.99)
//   precoConfirmado  false = mostra "preço de referência"
//   disponivel    true = libera o botão de compra; false = "Avise-me"
//   cores         ids das cores do modelo (ver CORES abaixo)
//   visual        tipo de câmera do modelo 3D: 'plateau-pro' | 'square-pro'
//                 | 'dual-diagonal' | 'pill-vertical'
//   fotos         (opcional) lista de fotos, ex.: ['img/fotos/iphone15-1.webp']
//                 Quando preenchida, substitui as imagens 3D geradas.
//   fotosPorCor   (opcional) fotos separadas por cor, ex.:
//                 { ultramarino: ['img/fotos/iphone-16-ultramarino.webp'] }
//                 A cor que não tiver foto continua com a imagem 3D.
//   destaque      true = aparece primeiro na vitrine
// =====================================================================

export const LOJA = {
  nome: 'RK Imports',
  slogan: 'Tecnologia sem limites.',
  whatsapp: '5585999988250', // só números, com 55 e DDD: (85) 99998-8250
  instagram: 'rkimportss0',
  notaPreco: 'Preço de referência. O valor final é confirmado no atendimento.',
  mostrarPrecos: false,          // false = o site não mostra valores; o cliente consulta pelo WhatsApp
  mostrarDisponibilidade: false, // false = não mostra "Disponível/Indisponível" nos produtos
};

export const CATEGORIAS = [
  { id: 'lacrados', nome: 'iPhones lacrados', descricao: 'Novos, na caixa, com garantia.' },
  { id: 'seminovos', nome: 'iPhones seminovos', descricao: 'Revisados, com procedência.' },
  { id: 'outros', nome: 'Outros produtos', descricao: 'Apple Watch, AirPods, iPad, JBL e acessórios. Em breve.' },
];

// Nome exibido e amostra de cor (bolinha) de cada acabamento.
export const CORES = {
  'bordo': { nome: 'Bordô', hex: '#5a1d27' },
  'glacial': { nome: 'Glacial', hex: '#b9cbd8' },
  'prateado': { nome: 'Prateado', hex: '#d8dadd' },
  'preto': { nome: 'Preto', hex: '#232326' },
  'laranja-cosmico': { nome: 'Laranja-cósmico', hex: '#c8682e' },
  'azul-profundo': { nome: 'Azul-profundo', hex: '#2b3a55' },
  'branco': { nome: 'Branco', hex: '#efede9' },
  'azul-nevoa': { nome: 'Azul-névoa', hex: '#a9bccd' },
  'salvia': { nome: 'Sálvia', hex: '#a8b49a' },
  'lavanda': { nome: 'Lavanda', hex: '#c7b7da' },
  'rosa': { nome: 'Rosa', hex: '#e9c6cc' },
  'verde': { nome: 'Verde', hex: '#b9c8b0' },
  'azul': { nome: 'Azul', hex: '#9fb4c8' },
  'amarelo': { nome: 'Amarelo', hex: '#eee3a8' },
  'ultramarino': { nome: 'Ultramarino', hex: '#5b6fd6' },
  'verde-acinzentado': { nome: 'Verde-acinzentado', hex: '#8fa8a1' },
  'meia-noite': { nome: 'Meia-noite', hex: '#22252b' },
  'estelar': { nome: 'Estelar', hex: '#e7e1d6' },
  'vermelho': { nome: '(PRODUCT)RED', hex: '#a3192a' },
  'roxo': { nome: 'Roxo', hex: '#b8a7c9' },
  'grafite': { nome: 'Grafite', hex: '#4a4b4f' },
  'dourado': { nome: 'Dourado', hex: '#e5d3b3' },
  'azul-sierra': { nome: 'Azul-sierra', hex: '#8aa6c1' },
  'verde-alpino': { nome: 'Verde-alpino', hex: '#5c6b5a' },
  'preto-espacial': { nome: 'Preto-espacial', hex: '#2c2b2e' },
  'roxo-profundo': { nome: 'Roxo-profundo', hex: '#4b3d55' },
  'titanio-natural': { nome: 'Titânio natural', hex: '#b5ada2' },
  'titanio-azul': { nome: 'Titânio azul', hex: '#3f4756' },
  'titanio-branco': { nome: 'Titânio branco', hex: '#e3e1dc' },
  'titanio-preto': { nome: 'Titânio preto', hex: '#2e2e30' },
  'titanio-deserto': { nome: 'Titânio-deserto', hex: '#c4ab90' },
};

const C15 = ['preto', 'azul', 'verde', 'amarelo', 'rosa'];
const C16 = ['ultramarino', 'verde-acinzentado', 'rosa', 'branco', 'preto'];
const C17 = ['lavanda', 'salvia', 'azul-nevoa', 'branco', 'preto'];
const C17P = ['laranja-cosmico', 'azul-profundo', 'prateado'];
const C18P = ['bordo', 'glacial', 'prateado', 'preto'];
const C13 = ['meia-noite', 'estelar', 'azul', 'rosa', 'verde', 'vermelho'];
const C13PM = ['grafite', 'dourado', 'prateado', 'azul-sierra', 'verde-alpino'];
const C14 = ['meia-noite', 'estelar', 'azul', 'roxo', 'amarelo', 'vermelho'];
const C14PM = ['preto-espacial', 'prateado', 'dourado', 'roxo-profundo'];
const C15P = ['titanio-natural', 'titanio-azul', 'titanio-branco', 'titanio-preto'];
const C16P = ['titanio-deserto', 'titanio-natural', 'titanio-branco', 'titanio-preto'];

// Fotos por cor (pasta img/fotos/)
const F = (nome) => [`img/fotos/${nome}.webp`];
const FOTOS_16 = { ultramarino: F('iphone-16-ultramarino'), rosa: F('iphone-16-plus-rosa'), preto: F('iphone-16-preto') };
const FOTOS_16P = { 'titanio-deserto': F('iphone-16-pro-titanio-deserto'), 'titanio-natural': F('iphone-16-pro-titanio-natural') };
const FOTOS_17 = { lavanda: F('iphone-17-lavanda') };
const FOTOS_18P = { bordo: F('iphone-18-pro-bordo'), glacial: F('iphone-18-pro-glacial'), prateado: F('iphone-18-pro-prateado'), preto: F('iphone-18-pro-preto') };
const FOTOS_17P = { 'laranja-cosmico': F('iphone-17-pro-laranja-cosmico'), 'azul-profundo': F('iphone-17-pro-azul-profundo'), prateado: F('iphone-17-pro-prateado') };
const FOTOS_17PM = { ...FOTOS_17P, prateado: F('iphone-17-pro-max-prateado') };
const FOTOS_15 = { azul: F('iphone-15-azul'), rosa: F('iphone-15-rosa') };
const FOTOS_15P = { 'titanio-natural': F('iphone-15-pro-titanio-natural'), 'titanio-azul': F('iphone-15-pro-titanio-azul') };

const lacrado = (id, modelo, geracao, armazenamento, preco, cores, visual, extra = {}) =>
  ({ id, modelo, geracao, categoria: 'lacrados', condicao: 'lacrado', armazenamento, preco, precoConfirmado: false, disponivel: false, cores, visual, fotos: [], ...extra });
const seminovo = (id, modelo, geracao, preco, cores, visual, extra = {}) =>
  ({ id, modelo, geracao, categoria: 'seminovos', condicao: 'seminovo', armazenamento: null, preco, precoConfirmado: false, disponivel: false, cores, visual, fotos: [], ...extra });

export const PRODUTOS = [
  // ---------------- iPhones lacrados ----------------
  lacrado('iphone-18-pro-max-256-lacrado', 'iPhone 18 Pro Max', 18, '256 GB', 12999, C18P, 'plateau-pro', { destaque: true, fotosPorCor: FOTOS_18P }),
  lacrado('iphone-18-pro-256-lacrado', 'iPhone 18 Pro', 18, '256 GB', 11999, C18P, 'plateau-pro', { destaque: true, fotosPorCor: FOTOS_18P }),
  lacrado('iphone-17-pro-max-256-lacrado', 'iPhone 17 Pro Max', 17, '256 GB', 11299, C17P, 'plateau-pro', { fotosPorCor: FOTOS_17PM }),
  lacrado('iphone-17-pro-256-lacrado', 'iPhone 17 Pro', 17, '256 GB', 10399, C17P, 'plateau-pro', { fotosPorCor: FOTOS_17P }),
  lacrado('iphone-17-256-lacrado', 'iPhone 17', 17, '256 GB', 5799, C17, 'pill-vertical', { fotosPorCor: FOTOS_17 }),
  lacrado('iphone-16-128-lacrado', 'iPhone 16', 16, '128 GB', 4699, C16, 'pill-vertical', { fotosPorCor: FOTOS_16 }),
  lacrado('iphone-15-128-lacrado', 'iPhone 15', 15, '128 GB', 3799, C15, 'dual-diagonal', { fotosPorCor: FOTOS_15 }),

  // ---------------- iPhones seminovos ----------------
  // Armazenamento, bateria e estado são informados quando a unidade entrar em estoque.
  seminovo('iphone-18-pro-max-seminovo', 'iPhone 18 Pro Max', 18, 8799.99, C18P, 'plateau-pro', { fotosPorCor: FOTOS_18P }),
  seminovo('iphone-18-pro-seminovo', 'iPhone 18 Pro', 18, 7899.99, C18P, 'plateau-pro', { fotosPorCor: FOTOS_18P }),
  seminovo('iphone-17-pro-max-seminovo', 'iPhone 17 Pro Max', 17, 6650, C17P, 'plateau-pro', { fotosPorCor: FOTOS_17PM }),
  seminovo('iphone-17-pro-seminovo', 'iPhone 17 Pro', 17, 6690, C17P, 'plateau-pro', { fotosPorCor: FOTOS_17P }),
  seminovo('iphone-17-seminovo', 'iPhone 17', 17, 4990, C17, 'pill-vertical', { fotosPorCor: FOTOS_17 }),
  seminovo('iphone-16-pro-max-seminovo', 'iPhone 16 Pro Max', 16, 4790, C16P, 'square-pro', { fotosPorCor: FOTOS_16P }),
  seminovo('iphone-16-pro-seminovo', 'iPhone 16 Pro', 16, 4190, C16P, 'square-pro', { fotosPorCor: FOTOS_16P }),
  seminovo('iphone-16-plus-seminovo', 'iPhone 16 Plus', 16, 3950, C16, 'pill-vertical', { fotosPorCor: FOTOS_16 }),
  seminovo('iphone-16-seminovo', 'iPhone 16', 16, 3650, C16, 'pill-vertical', { fotosPorCor: FOTOS_16 }),
  seminovo('iphone-15-pro-seminovo', 'iPhone 15 Pro', 15, 3450, C15P, 'square-pro', { fotosPorCor: FOTOS_15P }),
  seminovo('iphone-15-seminovo', 'iPhone 15', 15, 2790, C15, 'dual-diagonal', { fotosPorCor: FOTOS_15 }),
  seminovo('iphone-14-pro-max-seminovo', 'iPhone 14 Pro Max', 14, 3190, C14PM, 'square-pro'),
  seminovo('iphone-14-plus-seminovo', 'iPhone 14 Plus', 14, 2590, C14, 'dual-diagonal'),
  seminovo('iphone-14-seminovo', 'iPhone 14', 14, 2190, C14, 'dual-diagonal'),
  seminovo('iphone-13-pro-max-seminovo', 'iPhone 13 Pro Max', 13, 2190, C13PM, 'square-pro'),
  seminovo('iphone-13-seminovo', 'iPhone 13', 13, 1790, C13, 'dual-diagonal'),

  // ---------------- Outros produtos ----------------
  // Cadastre aqui Apple Watch, AirPods, iPad, JBL e acessórios, com categoria: 'outros'.
  // Exemplo:
  // { id: 'airpods-pro-3', modelo: 'AirPods Pro 3', categoria: 'outros', condicao: 'lacrado', armazenamento: null,
  //   preco: 1999, precoConfirmado: true, disponivel: true, cores: [], fotos: ['img/fotos/airpods-pro-3.webp'] },
];
