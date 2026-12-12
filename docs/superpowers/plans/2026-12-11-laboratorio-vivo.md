# Laboratório vivo: plano

**Spec:** `docs/superpowers/specs/2026-12-11-laboratorio-vivo-design.md`
**Arquitetura:** Vite na raiz, `index.html` estático, módulos em `src/`, ilhas React só para os fundos e os títulos. Execução direta, em uma sessão.

## Restrições

- `base: './'`, para funcionar em `/portfolio/`.
- Arquivos estáticos em `public/assets`, com os mesmos endereços de hoje (`assets/...`).
- Nenhuma fonte ou script de terceiros em tempo de execução.

## Pontos de atenção

1. Celular sem mouse: nada pode depender de hover, e arrastar no laboratório não pode travar a rolagem.
2. Sem WebGL: a cor do mundo continua no fundo e o laboratório explica o que falta.
3. Desenho vazio ou de um ponto só: distância e melodia não podem gerar NaN.
4. Som só toca depois de um clique e para ao sair da aba.
5. Janela redimensionada: marcadores, passagens e telas se ajustam.

## Tarefas

- [x] **1. Build.** `package.json`, `vite.config.js`, `public/`, `deploy.yml` publica `dist`. Prova: `npm run build` e página idêntica à atual.
- [x] **2. Número compartilhado.** `src/numero.js`: `numero.definir({ tracos, probabilidades })`, evento `mudou`; `normalizar(tracos)`; `campoDeDistancia(tracos, lado) -> Float32Array`. Testes: vazio, um ponto, sinal dentro e fora do traço.
- [x] **3. Fundos vivos e passagens.** `src/fundos.jsx`, `src/passagens.js`.
- [x] **4. Microtransições.** `src/estilo/transicoes.css`, `src/transicoes.js`.
- [x] **5. Galeria.** `src/galeria.js`, `src/capas.js`.
- [x] **6. Laboratório.** `src/laboratorio/`: `index.js`, `motor.js` (WebGL), `som.js` com `melodia(tracos, passos)`. Testes da melodia.
- [x] **7. Verificação.** 1440, 768 e 375 px, teclado, movimento reduzido, console limpo, tamanho do build.
