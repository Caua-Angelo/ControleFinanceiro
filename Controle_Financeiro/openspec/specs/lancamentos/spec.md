# lancamentos Specification

## Purpose

Definir o que uma transação aceita na descrição e na data, e como ela é editada, excluída e marcada na lista.

## Requirements

### Requirement: Sinal de mais na descrição da transação
A API SHALL aceitar o caractere "+" na descrição da transação, ao criar e ao editar. Os outros caracteres recusados antes MUST continuar recusados.

#### Scenario: Investimento com "+" no nome
- **WHEN** a pessoa cadastra um investimento com a descrição "Tesouro IPCA+ 2035"
- **THEN** a transação é salva e aparece com a descrição "Tesouro IPCA+ 2035"

#### Scenario: Caractere ainda recusado
- **WHEN** a pessoa cadastra uma transação com a descrição "Mercado!"
- **THEN** a API recusa com "Na descrição, use só letras, números e os sinais . , ( ) + -"

### Requirement: Categoria na edição da compra parcelada
A tela de editar compra parcelada SHALL mostrar o campo Categoria, preenchido com a categoria atual da compra e só com categorias de despesa. O sistema MUST recusar salvar a compra sem uma categoria escolhida.

#### Scenario: Trocar a categoria
- **WHEN** o usuário abre a edição de uma compra parcelada sem parcelas pagas, escolhe outra categoria e salva
- **THEN** a compra fica com a categoria nova, e os outros dados continuam iguais

#### Scenario: Só categorias de despesa
- **WHEN** o usuário abre o campo Categoria na edição de uma compra parcelada
- **THEN** a categoria atual aparece escolhida e as categorias de receita e de investimento não aparecem

#### Scenario: Sem categoria
- **WHEN** o usuário deixa a categoria em "Selecione" e salva
- **THEN** o app avisa que falta a categoria e não salva

### Requirement: Segurar para excluir a transação
Na lista de transações, o botão "Excluir" SHALL excluir só depois de ser segurado por 1,2 segundo, com o dedo, o mouse, Enter ou Espaço, enchendo de vermelho enquanto isso. Soltar antes MUST NOT excluir. Um toque rápido SHALL avisar que é preciso segurar. Acionado por leitor de tela, o botão SHALL pedir confirmação.

#### Scenario: Segurar até o fim
- **WHEN** a pessoa segura "Excluir" por 1,2 segundo
- **THEN** a transação sai da lista, sem outra pergunta, com a opção de desfazer

#### Scenario: Soltar antes
- **WHEN** a pessoa toca em "Excluir" e solta logo
- **THEN** a transação continua na lista e aparece "Segure o botão para excluir."

### Requirement: Transação com data futura
A API SHALL aceitar data futura em receita, despesa e investimento, ao criar e ao editar, até 5 anos depois de hoje, e MUST recusar data além disso. A transação futura SHALL contar nos totais do mês dela, como as outras.

#### Scenario: Gasto que já se sabe que vem
- **WHEN** hoje é 27/12/2026 e a pessoa cadastra a despesa "IPVA" com data 15/01/2027
- **THEN** a transação é salva, janeiro de 2027 fica disponível no seletor e ela conta nas despesas de janeiro

#### Scenario: Ano digitado errado
- **WHEN** a pessoa cadastra uma transação com data 15/01/2206
- **THEN** a API recusa e explica que a data pode ser de até 5 anos à frente

#### Scenario: Compra parcelada
- **WHEN** a pessoa cadastra uma compra parcelada com data futura
- **THEN** o app avisa que a data não pode ser futura e não salva

### Requirement: Etiqueta "Previsto" na lista de transações
Na lista de transações, cada transação com data depois de hoje SHALL mostrar a etiqueta "Previsto" ao lado da descrição. A partir do dia da transação, a etiqueta MUST NOT aparecer.

#### Scenario: Antes do dia
- **WHEN** hoje é 27/12/2026 e a transação é de 15/01/2027
- **THEN** ela mostra "Previsto"

#### Scenario: O dia chegou
- **WHEN** hoje é 15/01/2027 e a transação é de 15/01/2027
- **THEN** ela aparece sem a etiqueta, sem a pessoa fazer nada

### Requirement: Valor digitado com ponto de milhar
Ao criar ou editar uma transação ou compra parcelada, o site SHALL gravar exatamente o valor que o campo mostra formatado. Um valor zerado ou vazio MUST ser recusado, sem gravar.

#### Scenario: Milhar sem centavos
- **WHEN** a pessoa digita 120000 e salva
- **THEN** o campo mostra "R$ 1.200,00" e a transação fica com R$ 1.200,00

#### Scenario: Milhar com centavos
- **WHEN** a pessoa cola "1.200,50" e salva
- **THEN** a transação fica com R$ 1.200,50

#### Scenario: Sem separador de milhar
- **WHEN** a pessoa cola "1200,50" ou "1200.50" e salva
- **THEN** a transação fica com R$ 1.200,50

#### Scenario: Resumo do parcelamento
- **WHEN** o campo mostra "R$ 1.200,00" em uma compra de 12 parcelas
- **THEN** o resumo mostra o total de R$ 1.200,00 e parcelas de R$ 100,00

#### Scenario: Texto que não é valor
- **WHEN** a pessoa digita letras
- **THEN** o campo as ignora e, vazio, não deixa salvar

### Requirement: Cadastro com a data de hoje
A janela de nova transação SHALL abrir com a data de hoje, ou com o dia escolhido quando for aberta por um dia do calendário. A pessoa SHALL poder trocar a data.

#### Scenario: Abrir o cadastro
- **WHEN** a pessoa clica em "+ Nova transação" em 27/12/2026
- **THEN** o campo da data mostra 27/12/2026

### Requirement: Salvar com Enter
Nas janelas de criar e de editar transação, compra parcelada ou recorrência, Enter num campo de texto SHALL fazer o mesmo que o botão de salvar, com os mesmos avisos. Enquanto salva, outro Enter MUST NOT enviar de novo.

#### Scenario: Enter no valor
- **WHEN** a pessoa preenche tudo e aperta Enter no campo do valor
- **THEN** a transação é salva uma única vez

#### Scenario: Campo faltando
- **WHEN** falta a categoria e a pessoa aperta Enter
- **THEN** o app avisa e não salva

### Requirement: Até 60 parcelas no cadastro
O cadastro de compra parcelada SHALL oferecer de 2 a 60 parcelas, como a edição.

#### Scenario: Compra em 48 vezes
- **WHEN** a pessoa cadastra uma compra em 48x
- **THEN** a compra é criada com 48 parcelas

### Requirement: Mesma janela para confirmar uma exclusão
Excluir cartão, compra parcelada, meta ou recorrência SHALL abrir uma janela do site com o nome do item, o que será apagado e os botões "Cancelar" e "Excluir". O foco SHALL começar em "Cancelar", e Esc MUST fechar sem excluir. A exclusão de uma transação continua com o botão de segurar, e a de várias usa esta janela.

#### Scenario: Confirmar
- **WHEN** a pessoa clica em "Excluir compra" e confirma na janela
- **THEN** a compra e as parcelas são excluídas

#### Scenario: Desistir
- **WHEN** a pessoa clica em "Cancelar" ou aperta Esc
- **THEN** nada é excluído

### Requirement: Salvar e adicionar outra
O cadastro SHALL ter o botão "Salvar e adicionar outra", que grava e mantém a janela aberta com o mesmo tipo, data, forma de pagamento e cartão, os outros campos vazios e o foco na descrição. O botão de salvar e o Enter continuam fechando a janela. Os dois botões SHALL ter o mesmo tamanho de letra, peso e cantos.

#### Scenario: Três compras seguidas
- **WHEN** a pessoa salva uma despesa no cartão com "Salvar e adicionar outra"
- **THEN** a despesa entra na lista e a janela continua aberta, em despesa no mesmo cartão, pronta para a próxima descrição

#### Scenario: Falha ao salvar
- **WHEN** a API recusa a transação
- **THEN** a janela continua com tudo que foi digitado

#### Scenario: Botões iguais
- **WHEN** a pessoa vê os dois botões lado a lado
- **THEN** só o preenchimento muda: um cheio, o outro com contorno

### Requirement: Duplicar transação
Cada transação da lista SHALL ter "Duplicar", que abre o cadastro preenchido com os dados dela e a data de hoje. Nada é gravado até a pessoa salvar. A cópia MUST NOT herdar a repetição mensal.

#### Scenario: Repetir um gasto antigo
- **WHEN** hoje é 28/12/2026 e a pessoa duplica "Mercado" de novembro
- **THEN** o cadastro abre com a descrição, o valor, a categoria e o pagamento iguais, em 28/12/2026

### Requirement: Desfazer a exclusão
Depois de excluir uma ou várias transações, um cartão, uma compra parcelada, uma meta, uma repetição ou um pagamento da fatura, o site SHALL mostrar por 6 segundos um aviso com "Desfazer". O item SHALL sair da lista e dos totais na hora, e "Desfazer" SHALL trazê-lo de volta igual. Fechar a página antes do prazo SHALL manter a exclusão. Se a exclusão falhar ou for recusada, o item SHALL voltar com o motivo.

#### Scenario: Desfazer a tempo
- **WHEN** a pessoa exclui "Mercado" e clica em "Desfazer"
- **THEN** a transação volta à lista e aos totais, com a mesma repetição e a mesma marca de importação

#### Scenario: Fechar a aba
- **WHEN** a pessoa exclui uma transação e fecha a aba 2 segundos depois
- **THEN** a transação continua excluída ao abrir o site de novo

#### Scenario: Sem resposta da API
- **WHEN** o prazo acaba e a API não responde
- **THEN** a transação volta à lista, com o aviso de que não foi excluída

#### Scenario: Meta excluída por engano
- **WHEN** a pessoa confirma a exclusão da meta "Viagem" e clica em "Desfazer"
- **THEN** a meta volta na mesma ordem e com o mesmo valor guardado

#### Scenario: Cartão com compras
- **WHEN** o prazo acaba e a API recusa excluir o cartão porque ele tem compras
- **THEN** o cartão volta à lista, com o aviso "Este cartão tem compras e não pode ser excluído."

### Requirement: Selecionar várias transações
A lista de transações SHALL ter o botão "Selecionar", que mostra uma caixinha em cada transação e a opção de marcar todas as do filtro atual, em todas as páginas. O site SHALL mostrar quantas estão marcadas. Mudar um filtro SHALL limpar a seleção. Compras parceladas e repetições MUST NOT ter caixinha.

#### Scenario: Todas do filtro
- **WHEN** a busca achou 34 transações em 4 páginas e a pessoa marca todas
- **THEN** aparece "34 selecionadas"

### Requirement: Excluir várias
Com transações marcadas, "Excluir" SHALL abrir a janela de confirmação com a quantidade e a soma, separada por receitas, despesas e investimentos. A API SHALL aceitar até 500 por pedido e MUST excluir todas ou nenhuma. Transação de outra conta MUST fazer o pedido inteiro ser recusado.

#### Scenario: Importação errada
- **WHEN** a pessoa marca 40 transações importadas por engano, clica em "Excluir" e confirma
- **THEN** as 40 saem da lista e dos totais, com um único "Desfazer"

#### Scenario: Transação de outra conta
- **WHEN** a API recebe uma lista com uma transação de outra conta
- **THEN** ela recusa e nada é excluído

### Requirement: Trocar a categoria de várias
Com transações marcadas do mesmo tipo, "Trocar categoria" SHALL pedir a categoria nova, só com as opções daquele tipo, e aplicá-la a todas ou a nenhuma. Com tipos diferentes, o botão SHALL ficar desligado e dizer o motivo.

#### Scenario: Recategorizar
- **WHEN** a pessoa marca 12 despesas e escolhe "Transporte"
- **THEN** as 12 ficam em "Transporte", com os outros dados iguais

#### Scenario: Tipos diferentes
- **WHEN** há uma receita e uma despesa marcadas
- **THEN** "Trocar categoria" fica desligado e explica que elas são de tipos diferentes

### Requirement: O que um lançamento aceita
A API SHALL exigir descrição de 3 a 100 caracteres na transação, valor maior que zero na transação e na compra parcelada, e categoria do mesmo tipo do lançamento. Só despesas SHALL poder usar um cartão, e a compra parcelada MUST ter um. A quantidade de um ativo SHALL ter no máximo 8 casas decimais.

#### Scenario: Receita no cartão
- **WHEN** alguém tenta gravar uma receita com um cartão
- **THEN** a API recusa e nada é gravado

#### Scenario: Descrição curta demais
- **WHEN** a descrição de uma transação tem 2 letras
- **THEN** a API recusa e diz o tamanho aceito

### Requirement: Devolução de uma despesa
O cadastro e a edição de uma despesa SHALL ter a caixa "Dinheiro devolvido (estorno ou reembolso)". Marcada, a despesa é uma devolução: o valor é digitado positivo e SHALL diminuir os gastos da categoria escolhida no mês em que o dinheiro voltou, pelas mesmas regras de mês e de fatura das compras. A API MUST aceitar a marca só em despesa de categoria de despesa e MUST recusá-la em compra parcelada e em recorrência. Com a caixa marcada, o formulário MUST NOT oferecer parcelamento nem "Repetir todo mês".

#### Scenario: Reembolso do plano de saúde
- **WHEN** em dezembro a pessoa gastou R$ 300,00 em "Saúde" e lança uma devolução de R$ 200,00 em "Saúde" com data de dezembro
- **THEN** "Saúde" mostra R$ 100,00 em dezembro e o total de Despesas diminui R$ 200,00

#### Scenario: Devolução em receita
- **WHEN** a API recebe a marca de devolução numa Receita
- **THEN** ela responde 400 e nada é gravado

### Requirement: Registrar devolução pela lista
Cada despesa da lista de transações e do calendário SHALL ter a ação "Registrar devolução", que abre o formulário de nova transação com a caixa de devolução marcada, a descrição, a categoria, o cartão e o valor da despesa, e a data de hoje.

#### Scenario: Devolução parcial
- **WHEN** a pessoa usa "Registrar devolução" numa compra de R$ 150,00 e muda o valor para R$ 50,00
- **THEN** a devolução é gravada com R$ 50,00, na mesma categoria e no mesmo cartão da compra

### Requirement: Totais sem menção à devolução
O card de Despesas, as categorias, os limites, a Análise e os gráficos SHALL mostrar só o valor já descontado das devoluções, MUST NOT mostrar texto, linha ou etiqueta sobre devolução e MUST NOT mostrar a devolução como item. Uma categoria com zero ou menos no mês MUST NOT aparecer nas listas de gastos nem na rosca. Um total abaixo de zero SHALL aparecer como R$ 0,00, e os gráficos SHALL desenhar zero.

#### Scenario: Compra com estorno
- **WHEN** em janeiro a pessoa gastou R$ 3.640,00 e recebeu R$ 459,90 em devoluções
- **THEN** o card de Despesas mostra R$ 3.180,10, sem nenhum texto sobre o valor devolvido

#### Scenario: Só devolução no mês
- **WHEN** em janeiro a única despesa de "Viagens" é uma devolução de R$ 120,00
- **THEN** "Viagens" não aparece em Gastos por categoria nem na rosca

### Requirement: Devolução no calendário e na lista
A devolução SHALL aparecer como lançamento só na lista de transações, no calendário, no extrato da fatura do cartão e em "Despesas dedutíveis" do Imposto de Renda, para a pessoa ver a compra e o estorno. Ela SHALL aparecer em verde, com o sinal "+" e a etiqueta "Devolução", na lista de transações, na grade do calendário, na lista do dia e na lista do celular, também com os valores escondidos.

#### Scenario: Estorno no cartão
- **WHEN** há um estorno de R$ 60,00 no cartão Nubank em 12/01
- **THEN** o dia 12 mostra "+R$ 60,00" em verde com a etiqueta "Devolução"

### Requirement: Reembolsos já lançados
As receitas já lançadas na categoria "Reembolsos" MUST continuar contando como hoje até a pessoa editar. Na edição, a pessoa SHALL poder trocar o tipo para Despesa, marcar a devolução e escolher a categoria do gasto. Ao escolher a categoria "Reembolsos" numa receita, o formulário SHALL avisar que o dinheiro de volta de uma compra lançada deve ser lançado como devolução, sem impedir o cadastro.

#### Scenario: Reembolso antigo
- **WHEN** há uma receita "Reembolso consulta" de R$ 200,00 em "Reembolsos" lançada antes da mudança
- **THEN** ela continua em Receitas, e as Despesas não mudam

#### Scenario: Converter um reembolso antigo
- **WHEN** a pessoa edita essa receita, troca para Despesa, marca a devolução e escolhe "Saúde"
- **THEN** Receitas diminuem R$ 200,00 e "Saúde" diminui R$ 200,00 no mesmo mês
