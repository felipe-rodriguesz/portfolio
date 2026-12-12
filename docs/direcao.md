# Direção visual e de movimento, dezembro de 2026

> A seção "Movimento" foi substituída por `superpowers/specs/2026-12-11-laboratorio-vivo-design.md`: agora há fundos animados, passagens entre seções e o laboratório. Cor por seção, tipografia e "mostrar funcionando" continuam valendo.

Substitui a versão descrita em `design-audit.md`.

## Diagnóstico da versão anterior

O site já tinha muito movimento: preloader, rolagem presa nos projetos, botões magnéticos, inclinação 3D, luz no cursor e entradas em todas as seções. Mesmo assim parecia estático, porque faltava direção: textos de 11 px, seis cartões iguais, etiquetas numeradas e fundo quase preto com lilás do começo ao fim.

## Decisões

- **Cor por seção.** Violeta para o autor, verde para o MEIU, preto para o DevRoast, limão para o gerenciador de tarefas. O topo assume a cor da seção que está por baixo.
- **Uma família tipográfica.** Archivo, variando largura e peso. Na rede neural, o peso deixa de ser estilo e vira dado.
- **Mostrar funcionando.** Rede real, telas reais do MEIU e um comparador no DevRoast, no lugar de ilustrações.
- **Sem preloader.** O conteúdo aparece assim que chega.

## Movimento

Referência: skills de [Emil Kowalski](https://github.com/emilkowalski/skills).

| Onde | O que acontece | Por quê |
| :-- | :-- | :-- |
| Topo | Nome e foto entram uma vez, em cerca de 1 s | Única entrada coreografada da página |
| Topo, ao rolar | A foto desce um pouco mais devagar que os nomes | Reforça a profundidade entre nome e foto |
| Rede | Um exemplo se desenha uma vez | Mostra como a seção funciona |
| MEIU | A tela troca em até 420 ms; pelo teclado, na hora | Mostra o que mudou |
| DevRoast | O corte segue o dedo, sem atraso | Manipulação direta |
| Contato | Um joinha confirma a cópia do e-mail | Retorno raro, ligado a uma ação |
| Botões | Reduzem para 97% ao apertar | Resposta ao toque |

Não há entrada por rolagem nas seções, efeito de hover em tela de toque nem animação contínua. Com movimento reduzido, a entrada e a profundidade somem e o exemplo aparece pronto. As animações da página usam `transform`, `opacity` e `clip-path`; a exceção é o peso dos dez algarismos, uma área pequena e isolada.
