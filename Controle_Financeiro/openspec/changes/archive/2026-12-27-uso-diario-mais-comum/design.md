# Design

## Decisions

1. **O mês vai no endereço** (`?mes=2026-11` e `?fatura=2026-11`), e não no navegador. Assim o F5 mantém o mês, e abrir o site de novo continua mostrando o mês atual, como hoje. Escolher um mês substitui o endereço, para o Voltar não passar mês por mês. Valor inválido ou mês indisponível é ignorado.
2. **Só a troca de aba entra no histórico.** Mês, lista e filtros não entram.
3. **O caminho de volta depois do login fica no `sessionStorage`** e só aceita telas do próprio site, para um link não mandar a pessoa a outro endereço. Sair pelo botão "Sair" não guarda caminho.
4. **A edição sai de `GestaoTransacoes` para um componente próprio**, para o calendário abrir a mesma janela. Alternativa descartada: levar a pessoa para a aba Transações, que a tira do calendário.
5. **A categoria fica embaixo da descrição**, e não em mais uma coluna, para a linha continuar cabendo em 768px.
6. **Uma única janela de exclusão**, com o nome do item, o que será apagado e os botões "Cancelar" e "Excluir". O foco abre em "Cancelar" e Esc fecha.
7. **A ordem e a quantidade por página ficam no navegador**, como o olhinho. São preferências sem dado pessoal.

## Risks

- [A extração da edição quebrar algo] → os testes atuais da edição continuam iguais e precisam passar.
- [Lista maior deixar a tela lenta] → o padrão é 10, e o Lighthouse do CI continua valendo.
