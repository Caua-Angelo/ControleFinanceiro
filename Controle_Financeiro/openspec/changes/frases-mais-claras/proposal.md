# Frases mais claras no site

## Why
O site usa palavras diferentes para a mesma coisa ("lançamento" e "transação", "recorrente" e "repetir todo mês") e alguns avisos não dizem o que a pessoa deve fazer. O dono do site pediu a lista do que está escrito e do que poderia ficar mais claro, e em 27/12/2026 aprovou os 139 pontos dela, com a proposta, o código e os testes na mesma entrega. O texto desta proposta foi fechado depois do código, a partir da lista aprovada.

## What Changes
- Uma palavra só para cada coisa: "transação", "Receitas" e "Despesas", "Todo mês", "Limites de gasto", "Baixar Excel ou PDF", "E-mail" e "Criar conta".
- O saldo do mês passa a dizer "Sobrou" ou "Faltou", com o valor sem sinal.
- Os avisos de erro dizem o que aconteceu e o que fazer. Campos vazios aparecem pelo nome ("Falta preencher: descrição e valor."), e um valor errado mostra o jeito certo ("Escreva o valor assim: 1.200,00").
- Explicações curtas onde há palavra de banco ou de imposto: proventos, dia de fechamento, dia de vencimento, despesas dedutíveis e JCP.
- "Projeção" vira "Simulação", com campos que dizem o que pedem.
- O botão do menu no celular diz se vai abrir ou fechar.
- A API passa a recusar com explicação a exclusão de um cartão que tem compras.
- O botão da lista de transações passa a "Limpar busca e categoria", para não ficar igual ao "Limpar filtros" da barra de cima.

Fora desta mudança: os períodos de 3, 6 e 12 meses, os e-mails enviados e os endereços do site.

## Capabilities

### New Capabilities
- `textos-do-site`: palavras e jeito de escrever de tudo que o site e a API dizem para a pessoa.

### Modified Capabilities
As regras que citam um texto que mudou: `analise-habitos`, `animacoes`, `busca-transacoes`, `compras-parceladas`, `conta-usuario`, `exportar-lancamentos`, `fatura-cartao`, `identidade-visual`, `investimentos`, `lancamentos`, `layout-telas`, `metas-economia`, `orcamento-categoria`, `perfil`, `primeiros-passos`, `protecoes-navegador`, `recuperacao-senha`, `resumo-calendario-abas`, `resumo-filtro-mensal` e `resumo-imposto-renda`.

## Impact
- Site: textos de cerca de 50 arquivos e `camposQueFaltam.ts`, novo. Os arquivos em Excel e PDF baixados usam as mesmas palavras.
- API: mensagens dos serviços e das entidades, e a conferência de compras antes de excluir um cartão.
- Sem mudança no banco e sem dado novo guardado.
