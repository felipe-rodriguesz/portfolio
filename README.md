# Portfólio de Felipe Rodrigues

Engenharia de software, inteligência artificial e desenvolvimento web fullstack.

**Site:** https://felipe-rodriguesz.github.io/portfolio/

## A ideia

Cada projeto aparece no próprio mundo: ocupa a tela com as cores do produto dele. O violeta é o território do autor, no topo e no contato.

O momento principal é uma rede neural de verdade. A pessoa desenha um número e a LeNet-5 treinada no [LeopaNet](https://github.com/felipe-rodriguesz/LeopaNet) lê ao vivo, no navegador, sem servidor. A certeza da rede define o peso de cada algarismo.

A passagem de um mundo para o outro é feita em 28 colunas de pixels, a mesma grade que a rede lê. No laboratório, o número desenhado vira fundo, forma 3D, textura (um retrato feito com o próprio número) ou som.

## Estrutura

- `index.html`: conteúdo e semântica. Tudo pode ser lido sem JavaScript.
- `src/app.js`: ponto de entrada. `src/secoes.js`, `src/rede.js` e `src/topo.js` cuidam das seções.
- `src/leopanet.js`: a rede em JavaScript puro (convolução, pooling e camadas densas).
- `src/ilhas.jsx`: fundos animados e letras que reagem ao cursor, em React.
- `src/entrada.jsx`: a tela do gerenciador de tarefas que cresce com a rolagem.
- `src/tecnico.jsx`: títulos "Laboratório" e "DevRoast" com letras editáveis.
- `src/raio.jsx` e `src/figuras/`: o logo em raios da seção de contato.
- `src/passagens.js`: transição de pixels entre as seções.
- `src/galeria.js`, `src/anel.jsx` e `src/capas.js`: anel de projetos, filtro por categoria e uma miniatura em código para cada projeto.
- `src/laboratorio/`: motor WebGL, som, controles e faixa de versões do laboratório.
- `src/compilacao.js` e `src/programa.js`: compilam os shaders em segundo plano, para a rolagem não parar.
- `src/ritmo.js`: baixa a resolução de um efeito se o aparelho não acompanhar.
- `src/estilo/`: cores, tipografia, transições e movimento.
- `public/assets/`: imagens, fonte, ícones e os pesos da rede em int8 (`rede/leopanet.bin`, 62 KB).
- `docs/`: decisões de design e de movimento.

## Créditos

- Fundos, letras reativas, anel de projetos, faixa do laboratório, logo em raios, títulos técnicos e entrada no gerenciador: [React Bits](https://reactbits.dev), de David Haz, licença MIT com Commons Clause (`src/vendor/react-bits/LICENSE.md`).
- Abas, números, interruptor e trocas de texto: [Transitions.dev](https://transitions.dev), de Jakub Antalik.
- Fonte [Archivo](https://github.com/Omnibus-Type/Archivo), licença OFL, servida localmente. Ícones do [Devicon](https://github.com/devicons/devicon).
- O laboratório, as passagens e as capas são código próprio. As telas do MEIU são do sistema real, com dados fictícios.

## A rede

| Versão | Acerto nas 10 mil imagens de teste do MNIST |
| :-- | :-- |
| Notebook, em PyTorch | 98,92% |
| Navegador, em int8 | 98,96% |

Antes da leitura, o desenho passa pelo mesmo preparo do MNIST: cabe em 20 × 20 pixels e é centralizado pelo centro de massa em um quadro de 28 × 28.

## Executar

```bash
npm install
npm run dev
```

`npm test` roda os testes e `npm run build` gera a pasta `dist`. O workflow `.github/workflows/deploy.yml` testa, gera e publica a `main` no GitHub Pages.
