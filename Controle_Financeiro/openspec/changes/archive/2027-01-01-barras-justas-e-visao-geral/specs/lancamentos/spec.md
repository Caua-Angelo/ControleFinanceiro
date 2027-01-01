## MODIFIED Requirements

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
