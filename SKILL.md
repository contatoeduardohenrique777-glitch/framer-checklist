---
name: framer-checklist
description: Audita um projeto do Framer contra o checklist de entrega da Layer Academy (estrutura, layout, tipografia, interações, organização e SEO) pelo conector do Framer, mostra o que está certo e o que não está, e corrige só o que o usuário aprovar, sem bagunçar a estrutura existente. Use sempre que o usuário pedir para revisar, validar, auditar ou conferir um projeto ou site no Framer, "rodar o checklist", "ver se está pronto para entregar/publicar", ou mandar um link framer.com/projects pedindo revisão, mesmo sem citar o checklist.
argument-hint: "Me dê um checklist geral dessa página: [cole o link do Framer]"
---

# Checklist de entrega Framer

O objetivo é conferir um projeto pronto sem o usuário ter que abrir camada por camada. Cada projeto é único: o checklist aponta o que olhar, não obriga a mudar. Uma correção automática em massa pode desmontar um layout que funciona, então **primeiro só leia e relate; altere apenas os itens que o usuário escolher**.

## Fluxo

1. Se o link do projeto não veio, responda só com o pedido abaixo e espere:

   > Cole o link do seu projeto do Framer (o endereço `framer.com/projects/...` que aparece no navegador). Exemplo: `Me dê um checklist geral dessa página: <link>`

   Com o link, mesmo sem outra instrução, faça a auditoria completa. Se o pedido citar uma página específica, relate essa página e o que é do projeto todo (SEO padrão, estilos, componentes). Abra com `open_project` do conector Framer e siga o README que ele devolve. Sem o conector, avise e pare.
2. Leia `references/auditoria.js` e rode o conteúdo em `read_only_exec`. Ele devolve fatos com IDs, não veredictos.
3. Tire screenshot de cada página em todos os breakpoints. O script não enxerga texto cortado, sobreposição nem rolagem lateral.
4. Julgue cada ponto abaixo, entregue o relatório e pare.

## Pontos

Se algo não for aplicável ou não puder ser lido, diga isso em vez de marcar como certo.

### Estrutura e layout
- **E1** Três breakpoints: 1200, 810 e 390. Larguras diferentes podem ser intencionais: aponte, não troque.
- **E2** Breakpoints e containers são stacks (ou grid).
- **E3** Cerca de 90% relative. Absolute vale para sobreposição intencional; olhe o uso antes de apontar.
- **E4** Breakpoints e quase todas as seções em Fit. Ignore ícones, imagens, botões e mockups com altura fixa.
- **E6** Frames principais em Fill.
- **E7** Navegação/header e rodapé em layout template **somente quando ficam com o mesmo estilo em todas as páginas**. Se a navegação muda com scroll variant (`scrollVariant` preenchido), ou usa variante ou controles diferentes entre páginas, deixe nas páginas e marque como "correto assim". Julgue navegação e rodapé separadamente.
- **E8** Breakpoint > Main > Section > Content.
- **E9** Padding vertical na Section, lateral no Content.
- **E10** Content com largura máxima, ajustada por breakpoint. **Os valores variam de projeto para projeto**: não exija 1000/700/400 nem outro número. Aponte só Content sem limite ou limite que não cabe no breakpoint.

### Tipografia
- **T1** Texto com mais de 390px usa Fill.
- **T3** Textos usam estilos, e os estilos grandes têm tamanhos por breakpoint.
- **T4** Títulos em H1 a H6.
- **T5** Parágrafos em P. Rótulo curto de botão não precisa ser apontado.

### Animações e interações
- **A1** Efeitos com parcimônia, não em todas as camadas.
- **A2** User Select None em texto dentro de elemento interativo.
- **A3** Componentes aninhados com a mesma transição.
- **A4** Um conjunto pequeno de tempos e curvas no site todo.
- **A5** Scroll Transform com Section in View.

### Acabamento e SEO
- **P1** Texto alternativo nas imagens (imagem puramente decorativa pode ficar sem).
- **P2** O que se repete mais de 3 vezes é componente.
- **P3** Nenhum blur acima de 20px.
- **P4** Tags: nav, footer, a nos links, button no clicável sem link, div no resto.
- **P5** Título, descrição e imagem social (a página pode herdar da raiz).
- **P6** Menu mobile em tela cheia trava a rolagem (Scroll Stopper).

### Extras de organização e SEO
- **S1** Um H1 por página e níveis em ordem, sem pular de H1 para H3. Título quebrado em dois textos H1 conta como dois.
- **S2** A raiz tem título, descrição, favicon e imagem social próprios. "My Framer Site" e "Made with Framer" são o padrão do Framer e contam como não preenchido.
- **S3** Existe página 404.
- **S4** Links sem destino vazio, quebrado ou `#`; os externos abrem em nova aba.
- **S5** Nenhuma página com `noIndex` sem querer; caminhos curtos, em minúsculas e descritivos.
- **S6** Cores em estilos do projeto, sem valores soltos nas camadas. Cor dentro de SVG ou imagem não conta.
- **S7** Camadas com nomes claros (nada de "Frame 12"), assets em pastas e componentes sem uso apontados (apontar, nunca apagar).
- **S8** Sem texto de exemplo (Lorem ipsum e afins); formulários com rótulos e destino de envio configurado (`getFormDestinations`).

## Relatório

```
# Checklist: <nome do projeto>
<N> certos · <N> para ajustar · <N> não se aplicam · <N> conferir à mão

## Ajustes seguros (não mexem no layout)
| # | Ponto | Onde | O que muda |

## Ajustes de estrutura (podem afetar o visual)
| # | Ponto | Onde | O que muda | Risco |

## Conferir à mão
## Certo ou não se aplica   (uma linha por ponto, com o motivo quando não se aplica)
```

Escreva "onde" com nome da página e da camada, não só ID. Termine perguntando quais números aplicar.

**Seguros:** metadados, texto alternativo, tags HTML, User Select, igualar transições, abrir link externo em nova aba, renomear camadas, organizar assets em pastas.
**Precisam de informação do usuário:** destino de links e formulários, texto que substitui o de exemplo. Pergunte, não invente.
Criar página 404, trocar caminho de página (exige redirect) e trocar cores soltas por estilos entram em estrutura.
**De estrutura:** converter em stack, mudar posição, altura ou largura, mover navegação para template, criar componentes, reorganizar camadas, trocar estilos de texto. Metadados e textos alternativos dependem de conteúdo: proponha o texto no relatório para o usuário aprovar, sem inventar fatos sobre o negócio.

## Ao aplicar

- Só os números aprovados, um grupo por vez. Releia o nó antes de editar, para não desfazer edição manual.
- Para ajuste de estrutura, trabalhe num branch se o projeto permitir, e compare screenshots antes e depois em todos os breakpoints. Se o visual mudou sem querer, reverta aquele item e avise.
- Não publique. No fim, liste o que mudou, o que ficou de fora e o link do branch, se houver.
