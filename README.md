# Portfólio de Felipe Rodrigues

Engenharia de software, inteligência artificial e desenvolvimento web fullstack.

**Site:** https://felipe-rodriguesz.github.io/portfolio/

## A ideia

Cada projeto aparece no próprio mundo: ocupa a tela com as cores do produto dele. O violeta é o território do autor, no topo e no contato.

O momento principal é uma rede neural de verdade. A pessoa desenha um número e a LeNet-5 treinada no [LeopaNet](https://github.com/felipe-rodriguesz/LeopaNet) lê ao vivo, no navegador, sem servidor. A certeza da rede define o peso de cada algarismo.

## Estrutura

- `index.html`: conteúdo e semântica.
- `styles.css`: cores, tipografia, seções e movimento.
- `app.js`: desenho, abas do MEIU, comparador do DevRoast, filtro de tecnologias e cópia do e-mail.
- `leopanet.js`: a rede em JavaScript puro (convolução, pooling e camadas densas).
- `assets/rede/leopanet.bin`: pesos do `leopanet_mnist.pth` em int8, com 62 KB.
- `docs/direcao.md`: decisões de design e de movimento.

HTML, CSS e JavaScript, sem build e sem dependências. Fonte [Archivo](https://github.com/Omnibus-Type/Archivo), com licença OFL, servida localmente. Ícones do [Devicon](https://github.com/devicons/devicon). As telas do MEIU são do sistema real, com dados fictícios.

## A rede

| Versão | Acerto nas 10 mil imagens de teste do MNIST |
| :-- | :-- |
| Notebook, em PyTorch | 98,92% |
| Navegador, em int8 | 98,96% |

Antes da leitura, o desenho passa pelo mesmo preparo do MNIST: cabe em 20 × 20 pixels e é centralizado pelo centro de massa em um quadro de 28 × 28.

## Executar

```bash
python -m http.server 8000
```

Abra `http://localhost:8000`. O workflow `.github/workflows/deploy.yml` publica a `main` no GitHub Pages.
