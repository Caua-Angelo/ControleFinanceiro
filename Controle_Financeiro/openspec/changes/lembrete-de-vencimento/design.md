# Design

## Decisions

1. **A própria API confere de hora em hora,** das 8h às 20h de Brasília. Ela já fica acordada pela chamada que o Supabase faz (`ManterApiAcordada.sql`). Se ela estiver fora do ar numa hora, a próxima conferência cobre. Se estiver fora no dia inteiro, o lembrete sai no dia seguinte, enquanto o dia de pagar não passou.
2. **Tabela `LembreteEnviado` com conta, cartão e mês, sem repetição.** O registro é gravado antes do envio e apagado se ele falhar, para o mesmo lembrete nunca sair duas vezes, mesmo com duas cópias da API no ar durante uma publicação.
3. **A soma da fatura passa a existir também na API.** As regras são as do site: dia de fechamento, parcelas, dia útil, feriados e pagamentos. Um arquivo de exemplos é lido pelos testes dos dois lados, para as contas não se afastarem.
4. **As repetições vencidas são lançadas antes da soma,** como já acontece ao abrir a lista.
5. **O link de desligar leva um código assinado, sem guardar nada novo,** e só serve para isso. A página pede um clique em "Desligar", porque alguns programas de e-mail abrem os links sozinhos.
6. **Teto diário de lembretes,** ajustável por variável, para não gastar os envios do plano do Brevo, dos quais dependem a confirmação e a recuperação de senha. O que passar do teto fica para o dia seguinte.

## Risks / Trade-offs

- **O lembrete pode cair no spam** → o conteúdo segue o modelo dos outros e-mails, com o mesmo remetente.
- **Quem não lança as compras recebe um valor menor** → o texto do e-mail diz de onde vem o valor.
- **Falha exatamente entre gravar e enviar** → aquele lembrete se perde. Foi preferido a mandar duas vezes.
