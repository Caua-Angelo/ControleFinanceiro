# Design

## Decisions

1. **A exclusão só vai para a API quando o prazo de desfazer acaba.** A transação some da lista e dos totais na hora. Apagar logo e recriar no "Desfazer" foi descartado: a transação voltaria com outro número, sem o vínculo com a repetição mensal e sem a marca da importação, e o mesmo extrato a traria duplicada.
2. **Sair da página ou da conta antes do prazo envia a exclusão na hora,** com um pedido que o navegador termina mesmo com a aba fechada. "Sair" espera esse envio antes de apagar o login.
3. **Se a API recusar ou não responder,** a transação volta para a lista com um aviso.
4. **Uma exclusão nova confirma a anterior,** para haver um "Desfazer" por vez.
5. **Rotas em lote em vez de um pedido por transação,** porque a API aceita 60 gravações por minuto. O teto de 500 segue a ideia do limite de linhas da importação. Acima disso, o site pede para diminuir a seleção.

## Risks / Trade-offs

- **O aparelho desligar ou perder a internet dentro dos 6 segundos** → a exclusão pode não chegar e a transação reaparece. Não há perda de dados; basta excluir de novo.
