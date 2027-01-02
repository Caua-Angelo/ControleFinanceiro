# Design

## Context

Quase todos os comportamentos já existem em alguma tela. A mudança leva cada um às outras, usando o componente que já está pronto.

## Decisions

### Valor já preenchido em "Paguei a fatura"

Com os valores escondidos, o campo começa com o que falta, mas mostra `R$ ••••`. Salvar sem mexer paga o que falta. O primeiro algarismo digitado começa um valor novo, à vista. Na edição de uma transação o valor continua à vista, porque a pessoa abriu para mexer nele.

### Erro de carregar e erro de enviar

Dois componentes: um com "Tentar de novo", para a lista que não veio, e uma caixa de erro sem botão, para o formulário. O aviso que some fica para sucesso e para ações sem formulário, como pausar uma repetição. Com dados guardados da última visita, a falha não os tira da tela.

### Desfazer para tudo

`exclusaoComDesfazer` hoje só conhece transações. Ela passa a receber o que enviar à API e o nome do item. A janela de confirmação continua. Uma nova exclusão confirma a anterior, e fechar a página envia a pendente.

O cartão com compras é recusado pela API só quando o prazo acaba. Nesse caso ele volta à lista com o motivo. A alternativa era consultar a API antes, com uma rota nova, e não compensa.

### "Cancelar" na "Nova transação"

Fechar pelo X continua guardando o que foi digitado. "Cancelar" limpa o formulário e, com algo digitado, pergunta antes. A ordem fica "Cancelar", "Salvar e adicionar outra" e "Salvar".

### Período no endereço

Cada lugar tem o próprio parâmetro, com o primeiro e o último mês. Trocar de período não cria um passo no botão Voltar, como já é com o mês.

## Risks / Trade-offs

- Tirar o balão do navegador exige conferir e-mail e tamanho de senha na tela. As regras são as que a API já usa.
- Durante os 6 segundos do "Desfazer", o item ainda existe na conta. Em outro aparelho, ele aparece até o prazo acabar.
