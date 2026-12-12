# Laboratório vivo: design

Aprovado em 11/12/2026, com a base visual "manter as cores".

## Por quê

O site funciona, mas parece estático: fundos chapados, seções empilhadas, "Mais projetos" e "Sobre" com cara de documento. O objetivo é um acabamento de galeria (Awwwards) sem perder o que já é próprio: nome gigante com a foto, uma cor por projeto e a rede neural ao vivo.

## A ideia

Tudo nasce da grade de 28 por 28 que a rede lê e do número que a pessoa desenha.

- **Passagens:** a cor de um projeto invade o seguinte em 28 colunas de pixels, conforme a rolagem.
- **Fundos vivos:** um por mundo, na cor dele.
- **Peso vira resposta:** as letras dos títulos mudam de peso perto do cursor, como os algarismos da rede.
- **Laboratório:** o número desenhado vira fundo, forma, textura e som.

## Decisões

| Parte | Escolha | Origem |
| :-- | :-- | :-- |
| Topo | Fibras de luz atrás da foto; letras reagem ao cursor | React Bits: GhostFibers, VariableProximity |
| MEIU | Curvas de relevo; marcador deslizante nas etapas | React Bits: Topography. Transitions.dev: tabs sliding |
| DevRoast | Terminal com falhas, que fica vermelho no modo roast; nota em tambor | React Bits: FaultyTerminal. Transitions.dev: number pop-in, toggle, text swap |
| Tarefas | Campo de pontos; vitrine inclina em 3D | React Bits: DotField. Transitions.dev: card tilt |
| Mais projetos | Galeria com abas e oito capas desenhadas por código | Transitions.dev: tabs sliding. Capas próprias |
| Laboratório | Quatro categorias: Fundo, Forma, Textura, Som | Próprio |
| Contato | Ondas de cor; rótulo do botão se transforma | React Bits: GradientWaves. Transitions.dev: text morph |

Categorias da galeria: Aplicações, Sistemas, Física e hardware. A proposta citava "IA e dados", mas nenhum dos oito projetos é de IA.

## Limites

- Todo o texto continua no HTML. Sem JavaScript ou WebGL, o site é lido por inteiro.
- React só entra nas ilhas animadas, carregadas depois do conteúdo.
- Movimento reduzido: nada se move sozinho.
- Nenhum fato, número ou link do portfólio muda.
- A licença do React Bits proíbe hospedar as ferramentas do site ou cópias parecidas. O laboratório é código próprio, não exporta código nem componentes.
- Publicação só com autorização do Felipe.

## Abordagens consideradas

1. **HTML com ilhas React (escolhida).** Mantém conteúdo, busca e carregamento rápido; aceita o React Bits sem reescrever o site.
2. Reescrever tudo em React. Mais peso no carregamento e nenhum ganho visível.
3. Portar os efeitos para JavaScript puro. Sem build, mas cada componente viraria manutenção própria.
