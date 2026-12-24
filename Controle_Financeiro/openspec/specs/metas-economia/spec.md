# metas-economia Specification

## Purpose

Definir como a pessoa cria metas de economia, guarda e retira valores e acompanha quanto falta, sem mexer nas transações.

## Requirements

### Requirement: Criar e alterar metas
A pessoa SHALL poder criar, alterar e excluir metas com nome de até 60 letras, valor maior que zero e, se quiser, um mês limite. O mês limite de uma meta nova MUST NOT estar no passado. Cada conta MUST ver e alterar só as próprias metas.

#### Scenario: Meta nova
- **WHEN** a pessoa cria a meta "Viagem" de R$ 2.000,00 até junho de 2027
- **THEN** ela aparece no card com R$ 0,00 guardados

#### Scenario: Excluir
- **WHEN** a pessoa exclui uma meta e confirma
- **THEN** a meta some, e as transações e o saldo continuam iguais

#### Scenario: Meta de outra conta
- **WHEN** alguém tenta alterar pela API uma meta de outra conta
- **THEN** a API responde 404 e nada muda

### Requirement: Guardar e retirar
A pessoa SHALL poder somar um valor ao total guardado ou retirar dele. Retirar mais do que há guardado MUST ser recusado. Uma meta concluída SHALL continuar permitindo retirar. Guardar ou retirar MUST NOT criar transação nem mudar saldo, despesas ou orçamento.

#### Scenario: Guardar
- **WHEN** a meta tem R$ 700,00 guardados e a pessoa guarda R$ 50,00
- **THEN** a meta mostra R$ 750,00, e o saldo do mês não muda

#### Scenario: Retirar demais
- **WHEN** a meta tem R$ 100,00 guardados e a pessoa tenta retirar R$ 150,00
- **THEN** nada muda e o app explica o motivo

#### Scenario: Dois valores ao mesmo tempo
- **WHEN** dois pedidos de R$ 50,00 chegam juntos
- **THEN** o total sobe R$ 100,00

### Requirement: Acompanhar o progresso
Cada meta SHALL mostrar o total guardado, o valor da meta, o percentual e quanto falta. Com mês limite, SHALL mostrar também quanto guardar por mês até lá. Metas concluídas SHALL ficar no fim da lista. Os valores seguem o olhinho.

#### Scenario: Quanto guardar por mês
- **WHEN** em dezembro de 2026 faltam R$ 1.400,00 para uma meta até junho de 2027
- **THEN** o card mostra "Guarde R$ 200,00 por mês até jun/27"

#### Scenario: Meta concluída
- **WHEN** o total guardado chega ao valor da meta
- **THEN** a meta aparece como "Concluída" e não pede valor por mês

#### Scenario: Prazo vencido
- **WHEN** o mês limite passou e ainda falta dinheiro
- **THEN** o card mostra que o prazo terminou e quanto falta, sem valor por mês
