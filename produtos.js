// =====================================================================
// RK Imports — DADOS DA LOJA (edite aqui)
//
// Um item por MODELO de iPhone. Na página do modelo o cliente escolhe a
// condição (novo lacrado ou seminovo), o armazenamento e a cor, e consulta
// o valor pelo WhatsApp. O site não mostra preços.
//
// Campos de cada modelo:
//   id              endereço da página (sem espaço, sem acento)
//   modelo          nome exibido
//   geracao         13 a 18 (filtro)
//   condicoes       ['lacrado', 'seminovo'] ou só uma delas
//   armazenamentos  opções que o cliente pode escolher
//   cores           ids das cores (ver CORES)
//   fotosPorCor     fotos de cada cor (pasta img/fotos/). Cor sem foto mostra
//                   a foto de outra cor do mesmo modelo, como imagem ilustrativa.
//   visual          só para modelos SEM nenhuma foto: imagem 3D usada no lugar
//   destaque        true = aparece primeiro
// =====================================================================

export const LOJA = {
  nome: 'RK Imports',
  slogan: 'Tecnologia sem limites.',
  whatsapp: '5585999988250', // só números, com 55 e DDD: (85) 99998-8250
  instagram: 'rkimportss0',
};

export const CONDICOES = { lacrado: 'Novo (lacrado)', seminovo: 'Seminovo' };

export const CORES = {
  'bordo': { nome: 'Bordô', hex: '#5a1d27' },
  'glacial': { nome: 'Glacial', hex: '#b9cbd8' },
  'prateado': { nome: 'Prateado', hex: '#d8dadd' },
  'preto': { nome: 'Preto', hex: '#232326' },
  'laranja-cosmico': { nome: 'Laranja-cósmico', hex: '#d9692a' },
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

const C15 = ['azul', 'rosa', 'preto', 'verde', 'amarelo'];
const C16 = ['ultramarino', 'rosa', 'preto', 'verde-acinzentado', 'branco'];
const C17 = ['lavanda', 'salvia', 'azul-nevoa', 'branco', 'preto'];
const C17P = ['laranja-cosmico', 'azul-profundo', 'prateado'];
const C18P = ['bordo', 'glacial', 'prateado', 'preto'];
const C13 = ['meia-noite', 'estelar', 'azul', 'rosa', 'verde', 'vermelho'];
const C13PM = ['grafite', 'dourado', 'prateado', 'azul-sierra', 'verde-alpino'];
const C14 = ['meia-noite', 'estelar', 'azul', 'roxo', 'amarelo', 'vermelho'];
const C14PM = ['preto-espacial', 'prateado', 'dourado', 'roxo-profundo'];
const C15P = ['titanio-natural', 'titanio-azul', 'titanio-branco', 'titanio-preto'];
const C16P = ['titanio-deserto', 'titanio-natural', 'titanio-branco', 'titanio-preto'];

// Fotos (pasta img/fotos/)
const F = (nome) => [`img/fotos/${nome}.webp`];
const FOTOS_18P = { bordo: F('iphone-18-pro-bordo'), glacial: F('iphone-18-pro-glacial'), prateado: F('iphone-18-pro-prateado'), preto: F('iphone-18-pro-preto') };
const FOTOS_17P = { 'laranja-cosmico': F('iphone-17-pro-laranja-cosmico'), 'azul-profundo': F('iphone-17-pro-azul-profundo'), prateado: F('iphone-17-pro-prateado') };
const FOTOS_17PM = { ...FOTOS_17P, prateado: F('iphone-17-pro-max-prateado') };
const FOTOS_17 = { lavanda: F('iphone-17-lavanda'), salvia: F('iphone-17-salvia'), branco: F('iphone-17-branco'), preto: F('iphone-17-preto'), 'azul-nevoa': F('iphone-17-azul-nevoa') };
const FOTOS_16 = { ultramarino: F('iphone-16-ultramarino'), rosa: F('iphone-16-plus-rosa'), preto: F('iphone-16-preto'), 'verde-acinzentado': F('iphone-16-verde-acinzentado'), branco: F('iphone-16-branco') };
const FOTOS_16P = { 'titanio-deserto': F('iphone-16-pro-titanio-deserto'), 'titanio-natural': F('iphone-16-pro-titanio-natural'), 'titanio-branco': F('iphone-16-pro-titanio-branco'), 'titanio-preto': F('iphone-16-pro-titanio-preto') };
const FOTOS_15 = { azul: F('iphone-15-azul'), rosa: F('iphone-15-rosa'), preto: F('iphone-15-preto'), verde: F('iphone-15-verde'), amarelo: F('iphone-15-amarelo') };
const FOTOS_15P = { 'titanio-natural': F('iphone-15-pro-titanio-natural'), 'titanio-azul': F('iphone-15-pro-titanio-azul'), 'titanio-branco': F('iphone-15-pro-titanio-branco'), 'titanio-preto': F('iphone-15-pro-titanio-preto') };
const FOTOS_14PM = { 'preto-espacial': F('iphone-14-pro-max-preto-espacial'), prateado: F('iphone-14-pro-max-prateado'), 'roxo-profundo': F('iphone-14-pro-max-roxo-profundo'), dourado: F('iphone-14-pro-max-dourado') };
const FOTOS_14 = { 'meia-noite': F('iphone-14-meia-noite'), estelar: F('iphone-14-estelar'), azul: F('iphone-14-azul'), roxo: F('iphone-14-roxo'), amarelo: F('iphone-14-amarelo'), vermelho: F('iphone-14-vermelho') };
const FOTOS_13PM = { grafite: F('iphone-13-pro-grafite'), prateado: F('iphone-13-pro-prateado'), 'verde-alpino': F('iphone-13-pro-verde-alpino'), dourado: F('iphone-13-pro-dourado'), 'azul-sierra': F('iphone-13-pro-azul-sierra') };
const FOTOS_13 = { 'meia-noite': F('iphone-13-meia-noite'), estelar: F('iphone-13-estelar'), rosa: F('iphone-13-rosa'), verde: F('iphone-13-verde'), vermelho: F('iphone-13-vermelho'), azul: F('iphone-13-azul') };

const AMBAS = ['lacrado', 'seminovo'];
const SEMI = ['seminovo'];
const GB_128 = ['128 GB', '256 GB', '512 GB'];
const GB_256 = ['256 GB', '512 GB'];

export const MODELOS = [
  { id: 'iphone-18-pro-max', modelo: 'iPhone 18 Pro Max', geracao: 18, condicoes: AMBAS, armazenamentos: GB_256, cores: C18P, fotosPorCor: FOTOS_18P, destaque: true },
  { id: 'iphone-18-pro', modelo: 'iPhone 18 Pro', geracao: 18, condicoes: AMBAS, armazenamentos: GB_256, cores: C18P, fotosPorCor: FOTOS_18P, destaque: true },
  { id: 'iphone-17-pro-max', modelo: 'iPhone 17 Pro Max', geracao: 17, condicoes: AMBAS, armazenamentos: GB_256, cores: C17P, fotosPorCor: FOTOS_17PM },
  { id: 'iphone-17-pro', modelo: 'iPhone 17 Pro', geracao: 17, condicoes: AMBAS, armazenamentos: GB_256, cores: C17P, fotosPorCor: FOTOS_17P },
  { id: 'iphone-17', modelo: 'iPhone 17', geracao: 17, condicoes: AMBAS, armazenamentos: GB_256, cores: C17, fotosPorCor: FOTOS_17 },
  { id: 'iphone-16-pro-max', modelo: 'iPhone 16 Pro Max', geracao: 16, condicoes: AMBAS, armazenamentos: GB_256, cores: C16P, fotosPorCor: FOTOS_16P },
  { id: 'iphone-16-pro', modelo: 'iPhone 16 Pro', geracao: 16, condicoes: AMBAS, armazenamentos: GB_128, cores: C16P, fotosPorCor: FOTOS_16P },
  { id: 'iphone-16-plus', modelo: 'iPhone 16 Plus', geracao: 16, condicoes: AMBAS, armazenamentos: GB_128, cores: C16, fotosPorCor: FOTOS_16 },
  { id: 'iphone-16', modelo: 'iPhone 16', geracao: 16, condicoes: AMBAS, armazenamentos: GB_128, cores: C16, fotosPorCor: FOTOS_16 },
  { id: 'iphone-15-pro', modelo: 'iPhone 15 Pro', geracao: 15, condicoes: AMBAS, armazenamentos: GB_128, cores: C15P, fotosPorCor: FOTOS_15P },
  { id: 'iphone-15', modelo: 'iPhone 15', geracao: 15, condicoes: AMBAS, armazenamentos: GB_128, cores: C15, fotosPorCor: FOTOS_15 },
  { id: 'iphone-14-pro-max', modelo: 'iPhone 14 Pro Max', geracao: 14, condicoes: SEMI, armazenamentos: GB_128, cores: C14PM, fotosPorCor: FOTOS_14PM, visual: 'square-pro' },
  { id: 'iphone-14-plus', modelo: 'iPhone 14 Plus', geracao: 14, condicoes: SEMI, armazenamentos: GB_128, cores: C14, fotosPorCor: FOTOS_14, visual: 'dual-diagonal' },
  { id: 'iphone-14', modelo: 'iPhone 14', geracao: 14, condicoes: SEMI, armazenamentos: GB_128, cores: C14, fotosPorCor: FOTOS_14, visual: 'dual-diagonal' },
  { id: 'iphone-13-pro-max', modelo: 'iPhone 13 Pro Max', geracao: 13, condicoes: SEMI, armazenamentos: GB_128, cores: C13PM, fotosPorCor: FOTOS_13PM, visual: 'square-pro' },
  { id: 'iphone-13', modelo: 'iPhone 13', geracao: 13, condicoes: SEMI, armazenamentos: GB_128, cores: C13, fotosPorCor: FOTOS_13, visual: 'dual-diagonal' },
];

// Outros produtos (Apple Watch, AirPods, iPad, JBL, acessórios) — em breve.
// Mesmo formato, com fotos: { id: 'airpods-pro-3', modelo: 'AirPods Pro 3', condicoes: ['lacrado'], armazenamentos: [], cores: [], fotos: ['img/fotos/airpods-pro-3.webp'] }
export const OUTROS = [];
