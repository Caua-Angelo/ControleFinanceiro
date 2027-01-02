# resumo-imposto-renda Specification

## Purpose

Juntar, por ano, os lançamentos que ajudam a preencher e conferir a declaração do imposto de renda.

## Requirements

### Requirement: Escolher o ano
A Visão geral SHALL ter, em "Mais ações" (⋯), a opção "Imposto de renda", que abre uma tela com o resumo de um ano. A tela SHALL oferecer só anos com lançamento e SHALL começar no ano anterior quando a data atual é de janeiro a maio, e no ano atual nos demais meses. Se esse ano não tiver lançamento, SHALL começar no mais recente que tiver.

#### Scenario: Época da declaração
- **WHEN** a pessoa abre a tela em março de 2027 e tem lançamentos em 2026
- **THEN** o ano escolhido é 2026

#### Scenario: Conta sem lançamentos
- **WHEN** a conta não tem nenhum lançamento
- **THEN** a tela explica que ainda não há o que resumir e não oferece baixar

#### Scenario: Falha ao carregar
- **WHEN** alguma consulta de lançamentos falha
- **THEN** a tela avisa que não conseguiu carregar tudo e não mostra totais nem oferece baixar

### Requirement: Proventos por ativo
A tela SHALL somar por descrição as Receitas da categoria "Rendimentos" com data no ano, da maior para a menor soma, sem diferenciar maiúsculas, acentos e espaços nas pontas. Ela SHALL orientar a conferir no informe da corretora se cada valor é dividendo, JCP ou rendimento de fundo.

#### Scenario: Vários pagamentos do mesmo ativo
- **WHEN** PETR4 pagou R$ 10,00 em maio e R$ 15,50 em agosto de 2026
- **THEN** o resumo de 2026 mostra PETR4 com 2 pagamentos e R$ 25,50

#### Scenario: Pagamento em outro ano
- **WHEN** BBDC4 pagou em 04/01/2027
- **THEN** o valor aparece em 2027, e não em 2026

### Requirement: Vendas por mês
A tela SHALL mostrar o total de cada mês com Receitas da categoria "Vendas", os itens de cada mês e o total do ano. Ela SHALL destacar o mês cujo total passa de R$ 20.000,00 e o ano cujo total passa de R$ 40.000,00. A tela MUST dizer que mostra o valor vendido, e não o lucro, e que a isenção mensal não vale para fundos imobiliários.

#### Scenario: Mês abaixo do limite
- **WHEN** as vendas de outubro somam R$ 1.257,36
- **THEN** outubro aparece sem destaque

#### Scenario: Mês acima do limite
- **WHEN** as vendas de um mês somam R$ 20.000,01
- **THEN** o mês é destacado, com a orientação de conferir se há imposto a pagar

### Requirement: Despesas dedutíveis
A tela SHALL listar as Despesas de "Saúde" e "Educação" do ano, com uma marca em cada uma. As devoluções dessas categorias SHALL aparecer como linhas negativas, porque só o valor não reembolsado é dedutível. Todas SHALL começar marcadas, e só as marcadas MUST entrar no total. Compra no cartão e devolução no cartão SHALL contar no ano da fatura, e parcela, no ano do vencimento. A tela SHALL citar o limite anual por pessoa da Educação sem reduzir o total.

#### Scenario: Tirar um gasto
- **WHEN** a pessoa desmarca "Farmácia", de R$ 80,00
- **THEN** o total de Saúde diminui R$ 80,00
- **AND** "Farmácia" continua desmarcada ao reabrir a tela no mesmo navegador

#### Scenario: Virada do ano
- **WHEN** uma consulta foi comprada no cartão em 20/12/2026 e a fatura vence em janeiro de 2027
- **THEN** ela aparece em 2027, com o aviso de que a compra foi feita em 2026

#### Scenario: Educação acima do limite
- **WHEN** os gastos marcados de Educação somam R$ 4.000,00
- **THEN** o total mostra R$ 4.000,00 e a tela avisa que o desconto vai até o limite por pessoa

#### Scenario: Marcas de outra conta
- **WHEN** outra pessoa entra na conta dela no mesmo navegador
- **THEN** as marcas da primeira conta não são usadas

#### Scenario: Consulta reembolsada
- **WHEN** há uma consulta de R$ 400,00 e uma devolução de R$ 250,00 em "Saúde" no ano
- **THEN** a devolução aparece como "−R$ 250,00" e o total de Saúde é R$ 150,00

### Requirement: Outros valores do ano
A tela SHALL mostrar os totais das demais categorias de Receita e dos aportes em "Previdência", para conferência. Junto do salário, ela MUST avisar que a declaração usa o valor bruto do informe da empresa.

#### Scenario: Salário
- **WHEN** a conta tem salários lançados em 2026
- **THEN** a tela mostra a soma e o aviso sobre o informe da empresa

### Requirement: Avisos da declaração
A tela SHALL dizer que o resumo não substitui os informes, que a posição em 31/12 não está incluída e que as deduções de Saúde e Educação só valem no modelo completo. Ela SHALL informar de que ano são os limites usados.

#### Scenario: Ano sem limites cadastrados
- **WHEN** o ano escolhido não tem limites próprios cadastrados
- **THEN** a tela usa os mais recentes e avisa para conferir na Receita

### Requirement: Baixar o resumo
A tela SHALL baixar o resumo do ano em Excel ou PDF, com os mesmos totais da tela, só com os gastos marcados e com os avisos. O arquivo SHALL ser gerado no navegador e MUST NOT ser enviado para nenhum serviço.

#### Scenario: Gasto desmarcado
- **WHEN** a pessoa desmarca um gasto e baixa o PDF
- **THEN** o gasto não aparece no arquivo e os totais são iguais aos da tela

### Requirement: Valores escondidos no resumo do imposto
Com os valores escondidos pelo olhinho, a tela SHALL mostrar `R$ ••••` no lugar dos valores da conta e SHALL avisar que o arquivo mostra os valores.

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos e a pessoa abre a tela
- **THEN** os valores da conta aparecem como `R$ ••••`
- **AND** ela vê o aviso antes de baixar

### Requirement: Gastos iguais juntos
Dois ou mais gastos dedutíveis com o mesmo nome, no mesmo grupo, SHALL aparecer numa linha só, com a quantidade, o período e a soma dos marcados. A linha SHALL abrir para mostrar cada gasto. Juntar MUST NOT mudar os totais nem os arquivos.

#### Scenario: Sete compras na farmácia
- **WHEN** a pessoa tem sete gastos "Farmácia" de junho a dezembro
- **THEN** a tela mostra uma linha "Farmácia" com "7 gastos, de jun a dez" e a soma deles

#### Scenario: Desmarcar todos
- **WHEN** a pessoa desmarca a linha "Farmácia"
- **THEN** os sete saem do total

#### Scenario: Desmarcar um
- **WHEN** a pessoa abre a linha e desmarca só um gasto
- **THEN** só ele sai do total, e a marca da linha mostra que nem todos estão marcados

#### Scenario: Compra feita em outro ano
- **WHEN** um dos gastos do grupo foi comprado no ano anterior
- **THEN** o grupo já aparece aberto, com o aviso nesse gasto
