# importar-extrato Specification

## Purpose

Trazer para o app os lançamentos do banco a partir do arquivo do extrato ou da fatura (OFX ou CSV), com uma conferência antes de gravar e sem repetir o que já foi lançado.

## Requirements

### Requirement: Ler o arquivo do banco
A aba Transações SHALL ter o botão "Importar extrato", que aceita arquivos OFX e CSV de até 2 MB e 500 linhas. O arquivo SHALL ser lido no navegador e MUST NOT ser enviado para nenhum serviço. Linhas sem data ou sem valor, como títulos e totais, SHALL ficar de fora, e a tela SHALL dizer quantas foram. Um arquivo que não puder ser lido SHALL gerar uma mensagem que diz o que fazer.

#### Scenario: Extrato da conta em OFX
- **WHEN** a pessoa escolhe um OFX com uma entrada de 6.200,00 e uma saída de 89,90
- **THEN** a conferência mostra uma receita e uma despesa, com data, descrição e valor

#### Scenario: Fatura do cartão
- **WHEN** o arquivo é de uma fatura de cartão
- **THEN** a pessoa escolhe qual dos seus cartões recebe as compras

#### Scenario: Colunas desconhecidas
- **WHEN** o CSV não tem colunas de data, descrição e valor reconhecidas
- **THEN** a tela explica o problema, sugere baixar o OFX e não importa nada

### Requirement: Conferir antes de lançar
Nada SHALL ser gravado antes de a pessoa confirmar. Em cada linha ela SHALL poder escolher se entra e mudar descrição, tipo e categoria. A categoria SHALL ser sugerida pelo lançamento mais recente com a mesma descrição e o mesmo tipo. A importação SHALL ficar bloqueada enquanto uma linha escolhida estiver sem categoria.

#### Scenario: Categoria sugerida
- **WHEN** o arquivo tem "Mercado Central" e a última despesa com esse nome foi em Mercado
- **THEN** a linha já vem com a categoria Mercado

#### Scenario: Várias linhas sem categoria
- **WHEN** a pessoa escolhe uma categoria para todas as linhas sem categoria
- **THEN** ela é aplicada às linhas escolhidas do tipo correspondente

#### Scenario: Caracteres não aceitos
- **WHEN** a descrição no arquivo é "PAG*LOJA/SP"
- **THEN** a linha mostra "PAG LOJA SP"

### Requirement: Não lançar em dobro
Uma linha já importada MUST NOT ser gravada de novo na mesma conta. Uma linha parecida com um lançamento existente SHALL vir desmarcada e mostrar qual é o lançamento. A pessoa SHALL poder marcá-la.

#### Scenario: Mesmo arquivo duas vezes
- **WHEN** a pessoa importa o mesmo arquivo outra vez
- **THEN** as linhas aparecem como já importadas e nenhuma é gravada

#### Scenario: Lançamento feito à mão
- **WHEN** existe uma despesa de 89,90 em 08/12 e o arquivo tem uma de 89,90 em 09/12
- **THEN** a linha vem desmarcada, com o aviso de que pode já estar lançada

#### Scenario: Importação apagada
- **WHEN** a pessoa exclui uma transação importada e importa o arquivo de novo
- **THEN** a linha pode ser lançada outra vez

### Requirement: Linhas que pedem atenção
Pagamento de fatura, parcela de compra e linha de saldo SHALL vir desmarcados, com o motivo ao lado. O crédito na fatura do cartão que não é pagamento SHALL vir marcado como devolução no cartão, com a categoria da despesa mais recente de mesma descrição. Linhas com data futura MUST NOT poder ser escolhidas.

#### Scenario: Pagamento de fatura
- **WHEN** o extrato da conta tem "Pagamento de fatura"
- **THEN** a linha vem desmarcada e explica que as compras já contam no cartão

#### Scenario: Parcela
- **WHEN** a fatura tem "Notebook 2/10"
- **THEN** a linha vem desmarcada e sugere o cadastro de compra parcelada

#### Scenario: Estorno na fatura
- **WHEN** a fatura tem um crédito "Estorno Loja X" de R$ 90,00 e há uma despesa "Loja X" em "Roupas e acessórios"
- **THEN** a linha vem marcada como devolução no cartão, em "Roupas e acessórios"

### Requirement: Gravar tudo ou nada
As linhas escolhidas SHALL ser gravadas juntas. Se uma for recusada, nenhuma SHALL ser gravada. O limite de transações da conta SHALL valer para a soma, e categorias e cartões MUST ser da própria pessoa.

#### Scenario: Importação concluída
- **WHEN** a pessoa confirma 12 linhas
- **THEN** o app avisa que 12 lançamentos foram importados e atualiza a lista

#### Scenario: Limite da conta
- **WHEN** a conta tem 9.995 de 10.000 transações e a pessoa confirma 12 linhas
- **THEN** nada é gravado e a mensagem explica o limite

#### Scenario: Categoria de outra conta
- **WHEN** uma linha usa a categoria de outra pessoa
- **THEN** a API recusa a importação inteira

### Requirement: Data futura recusada na importação
A API MUST recusar a importação que tenha linha com data depois de hoje em Brasília, dizendo qual é a linha, sem gravar nenhuma.

#### Scenario: Linha futura enviada direto à API
- **WHEN** a importação tem 3 linhas e uma é de amanhã
- **THEN** a API recusa, cita a descrição dessa linha e nenhuma das 3 é gravada
