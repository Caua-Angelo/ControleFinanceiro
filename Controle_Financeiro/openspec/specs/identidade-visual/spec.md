# identidade-visual Specification

## Purpose

Garante que o site se apresente como Octapod em todas as telas, com o mesmo nome, logo, favicon e paleta de cores, de forma legível e consistente.

## Requirements

### Requirement: Nome Octapod em todo texto de marca
Todo texto que identifica o site para o usuário SHALL usar o nome "Octapod": título da aba do navegador, cabeçalho, rodapé, tela de login e tela de cadastro. O nome "Controle Financeiro" MUST NOT aparecer em nenhuma tela.

#### Scenario: Título da aba
- **WHEN** o usuário abre qualquer página do site
- **THEN** a aba do navegador mostra um título que começa com "Octapod"

#### Scenario: Cabeçalho e rodapé das telas logadas
- **WHEN** o usuário logado abre o Resumo, Transações, Perfil ou Cartões
- **THEN** o cabeçalho e o rodapé mostram "Octapod"
- **AND** o texto "Controle Financeiro" não aparece na página

#### Scenario: Login e cadastro
- **WHEN** o usuário abre a tela de login ou a de cadastro
- **THEN** o topo do formulário mostra o logo e o nome "Octapod"

### Requirement: Logo Octapod
O logo do Octapod (um polvo estilizado) SHALL aparecer no cabeçalho, no login e no cadastro, com texto alternativo "Octapod". O logo antigo MUST NOT aparecer em nenhuma tela.

#### Scenario: Logo no cabeçalho leva ao Resumo
- **WHEN** o usuário logado clica no logo do cabeçalho
- **THEN** o site abre o Resumo

#### Scenario: Leitor de tela
- **WHEN** um leitor de tela passa pelo logo
- **THEN** ele anuncia "Octapod"

### Requirement: Favicon Octapod
O site SHALL servir um favicon com o símbolo do Octapod, tanto no ambiente local quanto na versão publicada.

#### Scenario: Favicon na versão publicada
- **WHEN** o usuário abre o site publicado na Vercel
- **THEN** a aba mostra o ícone do Octapod, e não o ícone padrão do navegador

### Requirement: Paleta única
As cores da interface (fundos, superfícies, textos, bordas, botões, foco e gráficos) SHALL vir da paleta do Octapod, definida em um único lugar, com um valor para o modo claro e outro para o escuro. Uma mudança de cor na paleta MUST se refletir em todas as telas sem editar cada tela.

#### Scenario: Botão principal em telas diferentes
- **WHEN** o usuário vê o botão principal no login, em Transações e em Cartões
- **THEN** os três têm a mesma cor de fundo e a mesma cor ao passar o mouse

#### Scenario: Gráficos do Resumo
- **WHEN** o usuário abre o gráfico de evolução no Resumo
- **THEN** as linhas, os eixos e a legenda usam cores da paleta do Octapod

#### Scenario: Cards no modo escuro
- **WHEN** o modo escuro está ligado
- **THEN** cards, janelas, campos, gráficos e avisos têm fundo escuro

### Requirement: Cores com significado financeiro
Receitas SHALL aparecer em verde, despesas em vermelho e investimentos em azul em cards, listas, gráficos e saldos. Nos totais da Visão geral, cada valor SHALL ter a mesma cor da sua parte na barra, e o que sobrou SHALL usar o verde das receitas. No modo escuro, essas cores SHALL ser `#7CC4A0`, `#E6A3A3` e `#8DB6E0`; no claro, os tons fortes da paleta, para manter o contraste. Saldo negativo MUST aparecer em vermelho.

#### Scenario: Card de saldo negativo
- **WHEN** o saldo do período é negativo
- **THEN** o valor do saldo aparece em vermelho

#### Scenario: Investimento na lista
- **WHEN** a lista mostra um investimento
- **THEN** o valor aparece na cor de investimento, e não na de despesa

#### Scenario: Receitas no card de totais
- **WHEN** a pessoa abre a Visão geral
- **THEN** Receitas e a parte "sobrou" da barra têm o mesmo verde, Despesas e "gasto" o mesmo vermelho, e Investimentos e "investido" o mesmo azul

### Requirement: Contraste legível
Nos modos claro e escuro, todo texto da interface SHALL ter contraste de pelo menos 4,5:1 com o fundo, e textos grandes (18px ou mais, ou 14px em negrito) de pelo menos 3:1, conforme WCAG 2.1 AA. No calendário, a conta MUST considerar o fundo do dia, parado e com o mouse em cima.

#### Scenario: Texto sobre o fundo escuro do cabeçalho
- **WHEN** o cabeçalho mostra os links do menu
- **THEN** o texto dos links tem contraste de pelo menos 4,5:1 com o fundo do cabeçalho

#### Scenario: Valor no calendário
- **WHEN** o calendário mostra uma entrada, uma saída ou um investimento num dia comum, num fim de semana ou num feriado
- **THEN** o valor tem contraste de pelo menos 4,5:1 com o fundo do dia

### Requirement: Idioma da página
A página SHALL declarar o idioma português do Brasil (`pt-BR`).

#### Scenario: Tradução automática
- **WHEN** o navegador lê o idioma da página
- **THEN** ele identifica português do Brasil e não oferece traduzir do inglês

### Requirement: Título de cada tela
A aba do navegador SHALL mostrar o nome da tela seguido de "Octapod".

#### Scenario: Abas do Resumo
- **WHEN** a pessoa abre a aba Transações
- **THEN** o título é "Transações · Octapod"

#### Scenario: Login
- **WHEN** a pessoa abre o login
- **THEN** o título é "Entrar · Octapod"

### Requirement: Link compartilhado
A página SHALL ter descrição, título e imagem do Octapod para quando o link é enviado numa conversa.

#### Scenario: Enviar o link
- **WHEN** alguém envia o endereço do site num aplicativo de mensagens
- **THEN** o aplicativo pode mostrar o nome, uma frase sobre o Octapod e o ícone do polvo

### Requirement: Tentáculos no login e na página não encontrada
O login e a página não encontrada SHALL mostrar tentáculos do polvo subindo do pé da tela. O desenho MUST NOT cobrir textos, campos ou botões, receber cliques nem ser lido por leitores de tela.

#### Scenario: Login no computador
- **WHEN** a pessoa abre o login numa tela larga
- **THEN** ela vê a frase "Todo o seu dinheiro, um mês de cada vez." e os tentáculos ao lado do formulário

#### Scenario: Login no celular
- **WHEN** a pessoa abre o login numa tela de 390px
- **THEN** o formulário aparece inteiro, com os tentáculos atrás dele e sem a frase

#### Scenario: Endereço que não existe
- **WHEN** a pessoa abre um endereço que não existe
- **THEN** ela vê "404", "Página não encontrada" e o botão "Ir para o início"

### Requirement: Barras e contornos visíveis no card
Nos modos claro e escuro, barras, colunas e contornos coloridos SHALL ter contraste de pelo menos 3:1 com o fundo do card, e o texto dentro de uma barra, de pelo menos 4,5:1 com ela. A regra não vale para botões cheios nem para as colunas esmaecidas dos meses anteriores.

#### Scenario: Barras no modo escuro
- **WHEN** a pessoa abre a Visão geral ou a Análise no modo escuro
- **THEN** as barras de receita, despesa e investimento têm contraste de pelo menos 3:1 com o card

#### Scenario: Porcentagem dentro da barra de totais
- **WHEN** a barra de totais tem 54% gasto
- **THEN** a porcentagem aparece na legenda, fora da barra, com contraste de pelo menos 4,5:1 com o card

#### Scenario: Trilho das barras
- **WHEN** a pessoa vê "Gastos por categoria" ou "Metas"
- **THEN** a parte cheia da barra tem contraste de pelo menos 3:1 com o trilho

### Requirement: Menu da conta com as iniciais
O cabeçalho SHALL ter um botão redondo com as iniciais da pessoa, igual no computador e no celular, que abre o menu da conta: Perfil, Contato, Usuários e Versão (só para a conta do dono) e Sair. O menu SHALL fechar com Esc, devolvendo o foco ao botão, com clique fora e ao escolher. O logo SHALL levar ao Resumo; Transações e Cartões MUST NOT aparecer no menu, porque são abertos pelas abas do Resumo.

#### Scenario: Abrir o menu
- **WHEN** Ana Souza, que não é a dona do site, clica no botão "AS"
- **THEN** aparecem "Perfil", "Contato" e "Sair", e não aparecem "Usuários" nem "Versão"

#### Scenario: Nome ainda não carregou
- **WHEN** a consulta da conta não respondeu ou falhou
- **THEN** o botão mostra um desenho de pessoa e o menu funciona do mesmo jeito

### Requirement: Contorno do teclado visível
Botão, link ou aba com contorno roxo de foco pelo teclado SHALL mostrar esse contorno com contraste de pelo menos 3:1 com o fundo em volta, nos modos claro e escuro e nas áreas de fundo escuro. A cor SHALL vir da paleta, sem transparência. O contorno MUST NOT aparecer no clique do mouse nem no toque.

#### Scenario: Filtros da Visão geral
- **WHEN** a pessoa chega ao filtro "Cartão" com a tecla Tab
- **THEN** um contorno lilás aparece em volta dele, com contraste de pelo menos 3:1 com o azul do fundo

#### Scenario: Botão num card claro
- **WHEN** a pessoa chega a "Definir limites" com a tecla Tab, no modo claro
- **THEN** o contorno aparece no roxo da marca

#### Scenario: Clique do mouse
- **WHEN** a pessoa clica no filtro "Receitas" com o mouse
- **THEN** o contorno não aparece

### Requirement: Títulos numa cor só
Os títulos de telas, blocos e janelas SHALL usar a cor do texto, sem degradê nem animação. Sobre as faixas azuis, SHALL ser brancos.

#### Scenario: Título na folha
- **WHEN** a pessoa abre a Visão geral no modo claro
- **THEN** "Calendário de transações" aparece no azul-escuro do texto

#### Scenario: Título numa faixa azul
- **WHEN** a pessoa abre a aba "Cartões"
- **THEN** "Fatura do mês" aparece em branco

### Requirement: Opção escolhida em roxo
A opção escolhida SHALL usar o roxo da marca: fundo roxo nas opções curtas, e contorno roxo com fundo roxo claro nas opções em caixa. Verde, vermelho e azul MUST NOT marcar uma escolha, porque significam receita, despesa e investimento. As abas, a faixa do mês e as seções do Perfil são navegação e ficam fora desta regra.

#### Scenario: Cartão escolhido
- **WHEN** a pessoa escolhe um cartão na aba Cartões
- **THEN** ele fica com contorno roxo e fundo roxo claro, sem verde

### Requirement: Botão principal de um tamanho só
O botão principal de toda tela e janela SHALL ter 40px de altura, com a mesma letra e os mesmos cantos. Ele SHALL ocupar a largura toda só no login, no cadastro e nas telas de senha e de confirmar o e-mail. O "+" do menu de baixo é a exceção.

#### Scenario: Comparar telas
- **WHEN** a pessoa vê "+ Nova transação", "+ Novo cartão" e "Enviar mensagem"
- **THEN** os três têm a mesma altura, a mesma letra e os mesmos cantos

### Requirement: Campos iguais
Os campos de texto, valor, data e escolha SHALL ter a mesma altura, os mesmos cantos e a mesma letra em todas as telas. No celular, a letra MUST ter pelo menos 16px, para o iPhone não aproximar a tela.

#### Scenario: Perfil e transação
- **WHEN** a pessoa compara o campo do nome no Perfil com o da descrição de uma transação
- **THEN** os dois têm a mesma altura, os mesmos cantos e a mesma letra
