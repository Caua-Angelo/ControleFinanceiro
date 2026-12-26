## Context

O extrato (`CardFatura`) recebe o dia de pagamento pronto, mas não sabe que dia é hoje. O calendário já recebe `hoje`. O sinal do valor vem de `sinalDoTipo`, em `Utils/calendario.ts`.

## Goals / Non-Goals

**Goals:** não sugerir um prazo que já passou nem um gasto em dobro.

**Non-Goals:** marcar fatura como paga, avisar de atraso ou mudar qualquer soma.

## Decisions

- **"O prazo foi até", e não "Paga" nem "Atrasada".** Compra à vista no cartão não tem marca de paga, então o app não sabe se a pessoa pagou. "Venceu em" também foi descartado: quando o pagamento é adiado para um dia útil, ele ficaria ao lado de "Vencimento dia 12, sábado", com duas datas de vencimento.
- **O dia de pagamento ainda é prazo.** A troca acontece quando hoje é depois do dia de pagamento, comparando datas "YYYY-MM-DD" no horário do aparelho.
- **A página passa `hoje` para o extrato**, como já faz com o calendário. Assim o teste escolhe o dia.
- **Tirar o sinal da compra, e não a compra nem a fatura.** As duas respondem a perguntas diferentes: em que dia comprei e em que dia pago. Entradas, saídas e investimentos mantêm o sinal.
- **A explicação só aparece quando há compra no cartão no que está sendo mostrado**, para não ocupar espaço à toa. No filtro "Saídas", por exemplo, ela some.

## Risks / Trade-offs

- Um valor sem sinal pode parecer erro à primeira vista → a linha de explicação e a cor roxa.
- Página aberta durante a virada do dia continua com o texto de ontem até a próxima atualização da tela → aceitável, o calendário já é assim.
