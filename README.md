# RK Imports — Site da loja

Site estático (HTML + JavaScript, sem build), pronto para o GitHub Pages.

## Onde editar
**`produtos.js`** concentra tudo o que muda com frequência:
- `LOJA`: WhatsApp, Instagram, aviso de "preço de referência";
- `PRODUTOS`: modelo, condição, armazenamento, preço, `disponivel` (true/false), cores e fotos.

Para liberar a compra de um produto: mude `disponivel: false` para `true` e, se quiser, `precoConfirmado: true`.
Para usar fotos próprias: suba as imagens em `img/fotos/` e preencha `fotos: ['img/fotos/arquivo.webp']` no produto.

## Arquivos
- `index.html` — página
- `store.js` — páginas, filtros, favoritos, WhatsApp
- `store.css` — visual
- `phone3d.js` — modelo 3D próprio do iPhone (Three.js), feito em código
- `hero3d.js` — banner 3D conduzido pela rolagem
- `motion.js` — rolagem suave e surgimento dos elementos
- `img/render/` — imagens dos aparelhos geradas a partir do modelo 3D (frente, traseira, lateral, câmeras, por cor)
- `img/hero/` — versão leve do banner (sequência de 24 imagens) para aparelhos mais fracos
- `config.js` — banco do CRM (usado só para buscar o WhatsApp/parcelamento e registrar pedidos de troca e encomenda)

## Testar as versões do banner
- `?hero=3d` na URL força a versão 3D
- `?hero=leve` força a versão leve
