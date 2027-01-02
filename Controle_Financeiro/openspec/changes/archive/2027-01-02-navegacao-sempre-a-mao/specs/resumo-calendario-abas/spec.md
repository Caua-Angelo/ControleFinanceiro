## ADDED Requirements

### Requirement: Filtros recolhidos em Transações no celular
Abaixo de 640px, a aba Transações SHALL mostrar o campo "Buscar" e, ao lado, o botão "Filtros". A categoria, a ordem e "Limpar busca e categoria" SHALL aparecer só depois de tocar nele. Com uma categoria escolhida, o botão SHALL mostrar "Filtros (1)", mesmo recolhido. As opções Todas, À vista, Parceladas e Todo mês SHALL caber numa linha. A partir de 640px, os filtros SHALL continuar sempre abertos.

#### Scenario: Abrir Transações no celular
- **WHEN** a pessoa abre Transações numa tela de 390px por 844px, com transações no mês
- **THEN** a primeira transação aparece sem rolar a página

#### Scenario: Abrir os filtros
- **WHEN** a pessoa toca em "Filtros"
- **THEN** aparecem a categoria, a ordem e "Limpar busca e categoria", e o leitor de tela anuncia que o botão está aberto

#### Scenario: Categoria escolhida
- **WHEN** a pessoa escolhe "Mercado" e recolhe os filtros
- **THEN** a lista continua só com "Mercado", e o botão mostra "Filtros (1)"

#### Scenario: Computador
- **WHEN** a pessoa abre Transações numa janela de 1366px
- **THEN** a busca, a categoria e a ordem aparecem como antes, sem o botão "Filtros"

## MODIFIED Requirements

### Requirement: Abas do Resumo
O Resumo SHALL ter uma barra com as abas "Visão geral", "Transações", "Cartões · R$ <total da fatura do Mês da fatura>", "Análise" e "Investimentos", no cabeçalho ou, no celular, no menu de baixo. A partir de 640px, as abas MUST usar `role="tablist"`/`tab`/`tabpanel` e trocar com as setas esquerda/direita (e Home/End). A aba ativa MUST ficar na URL (`?aba=`). Sem `?aba=` ou com valor desconhecido (inclusive o antigo `evolucao`), a aba ativa SHALL ser "Visão geral".

#### Scenario: Trocar de aba pelo teclado
- **WHEN** o foco está na aba "Visão geral" e o usuário aperta a seta para a direita
- **THEN** a aba "Transações" fica selecionada, recebe o foco e mostra a tela de transações do mês

#### Scenario: Abrir direto numa aba
- **WHEN** o usuário abre `/?aba=cartoes`
- **THEN** a aba "Cartões" está selecionada e a Fatura do mês aparece

#### Scenario: Total da fatura na aba
- **WHEN** a fatura do mês escolhido soma R$ 1.210,15
- **THEN** a aba mostra "Cartões · R$ 1.210"

#### Scenario: Link antigo da aba Evolução
- **WHEN** o usuário abre `/?aba=evolucao`
- **THEN** a aba "Visão geral" está selecionada e não existe aba "Evolução"

#### Scenario: Abrir a análise
- **WHEN** o usuário abre `/?aba=analise`
- **THEN** a aba "Análise" está selecionada, com o botão de período no lugar do seletor de mês e do filtro de tipo

#### Scenario: Abrir os investimentos
- **WHEN** o usuário abre `/?aba=investimentos`
- **THEN** a aba "Investimentos" está selecionada, com o botão de período no lugar do seletor de mês e do filtro de tipo

#### Scenario: Abas no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** "Geral", "Transações", "Cartões", "Análise" e "Invest." aparecem no menu de baixo, na mesma linha, sem cortar nenhum nome

### Requirement: Tela única de transações
A aba "Transações" do Resumo SHALL reunir a lista e a gestão das transações: a lista do mês do Período, já com o filtro de tipo da barra ("Todos os meses" mostra todos), o campo de busca e o filtro de categoria, o seletor Todas / À vista / Parceladas, a paginação, e as ações de editar, excluir, ver e pagar parcelas e excluir compra parcelada. O botão "+ Nova transação" SHALL abrir o cadastro de transação ou compra parcelada num modal. No celular, ele SHALL ser o "+" do menu de baixo.

#### Scenario: Lista segue o Período
- **WHEN** o Período é novembro de 2026 e o usuário abre a aba Transações, sem busca
- **THEN** a lista mostra só as transações de novembro de 2026, e as compras parceladas com parcela nesse mês

#### Scenario: Todos os meses
- **WHEN** o usuário escolhe "Todos os meses" no Período
- **THEN** a lista mostra as transações de todos os meses

#### Scenario: Cadastrar pela aba
- **WHEN** o usuário clica em "+ Nova transação", preenche e salva
- **THEN** o modal fecha e a nova transação aparece na lista e nos totais do Resumo

#### Scenario: Editar e excluir pela aba
- **WHEN** o usuário clica em Editar ou Excluir numa transação da lista
- **THEN** a transação é editada ou excluída sem sair da aba

#### Scenario: Busca em todos os meses
- **WHEN** o usuário digita uma busca, com novembro de 2026 no Período
- **THEN** a lista mostra o que foi achado em todos os meses, como descrito em `busca-transacoes`

### Requirement: Cadastrar transação pela Visão geral
A aba "Visão geral" SHALL mostrar na faixa do mês o botão "+ Nova transação", que abre o mesmo modal de cadastro da aba Transações. No celular, ele SHALL ser o "+" do menu de baixo. Depois de salvar, a pessoa MUST continuar na Visão geral, com os dados do Resumo atualizados.

#### Scenario: Cadastrar sem sair da Visão geral
- **WHEN** a pessoa clica em "+ Nova transação" na Visão geral, preenche e salva
- **THEN** o modal fecha e a aba "Visão geral" continua selecionada
- **AND** a nova transação entra nos totais e no calendário do mês dela

#### Scenario: Cadastrar compra parcelada
- **WHEN** a pessoa cadastra pela Visão geral uma despesa no cartão em 2 ou mais parcelas
- **THEN** a compra parcelada é criada e o total da aba Cartões é atualizado

#### Scenario: Fechar sem salvar
- **WHEN** o modal está aberto e a pessoa clica no X, clica fora ou aperta Esc
- **THEN** o modal fecha sem cadastrar nada, e o que foi digitado volta ao abri-lo de novo

#### Scenario: Mês sem lançamentos
- **WHEN** o mês escolhido não tem nenhum lançamento
- **THEN** o botão "+ Nova transação" continua disponível na Visão geral

#### Scenario: Celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px
- **THEN** o cadastro abre pelo "+" do menu de baixo, e não há outro botão "+ Nova transação" na tela

#### Scenario: Todos os meses
- **WHEN** o Período é "Todos os meses" e o calendário não aparece
- **THEN** o botão "+ Nova transação" continua na faixa do mês e, no celular, o "+" continua no menu de baixo

### Requirement: Faixa do mês sempre à vista
Na Visão geral e em Transações, o seletor de mês e o filtro de tipo SHALL ficar numa faixa no começo do conteúdo, fora do cabeçalho. A Análise e os Investimentos SHALL mostrar nela o botão de período. Ao rolar a página, a faixa SHALL parar no topo, logo abaixo do cabeçalho quando ele também está preso, com um fundo de ponta a ponta, e MUST NOT mudar de altura ao escolher um filtro. No celular, o ⋯ da Visão geral SHALL ficar na linha do mês.

#### Scenario: Rolar no computador
- **WHEN** a pessoa rola a Visão geral numa janela de 1440px
- **THEN** o mês, o filtro de tipo, "+ Nova transação" e o ⋯ continuam à vista, abaixo do cabeçalho

#### Scenario: Rolar no celular
- **WHEN** a pessoa rola a Visão geral numa tela de 360px
- **THEN** continuam à vista o mês, o ⋯, o filtro de tipo e o menu de baixo, sem rolagem horizontal da página

### Requirement: Mais ações da Visão geral
Ao lado do "+ Nova transação" ou, no celular, na linha do mês, a Visão geral SHALL ter o botão "Mais ações" (⋯), que abre uma lista com "Baixar Excel ou PDF" e "Imposto de renda". A lista SHALL fechar com Esc, devolvendo o foco ao botão, com clique fora e ao escolher. Antes de os dados chegarem, "Baixar Excel ou PDF" SHALL aparecer desligado.

#### Scenario: Exportar
- **WHEN** a pessoa abre "Mais ações" e escolhe "Baixar Excel ou PDF"
- **THEN** a lista fecha e a janela de exportar abre

#### Scenario: Fechar com Esc
- **WHEN** a lista está aberta e a pessoa aperta Esc
- **THEN** ela fecha e o foco volta ao botão ⋯
