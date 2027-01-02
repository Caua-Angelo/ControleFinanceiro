# Proposal

## Why

O Cauã pediu, em 02/01/2027, a lista dos padrões que o site não segue em todas as páginas e escolheu corrigir os 16 encontrados. Esta mudança cobre os nove do uso. Dois são defeitos: com os valores escondidos, algumas janelas mostram valores, e "Gerenciar cartões" diz que não há cartão quando a lista não carrega.

## What Changes

- **Olhinho**: vale também em "Paguei a fatura", ao excluir um pagamento e em "Importar extrato".
- **Falha ao carregar**: toda tela diz o que não carregou e tem "Tentar de novo".
- **Voltar**: também em Perfil, Usuários, Contato e Política de privacidade, para quem entrou.
- **Política de privacidade**: com o menu do site para quem entrou e com o cabeçalho do Contato para quem não entrou.
- **Erro no campo**: login, cadastro, senhas, Perfil e Contato passam a mostrar o motivo embaixo do campo, como as janelas.
- **Erro ao enviar**: fica na tela, perto do botão, até a próxima tentativa.
- **Botões das janelas**: "Cancelar" à esquerda e o principal à direita em todo cadastro e edição.
- **Desfazer**: também ao excluir cartão, compra parcelada, meta, repetição e pagamento da fatura.
- **Período**: continua escolhido ao atualizar a página.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `ocultar-valores`: janelas de consulta e valor que já vem preenchido.
- `avisos`: falha ao carregar e erro ao enviar.
- `layout-telas`: "Voltar" em mais telas.
- `privacidade`: cabeçalho da página.
- `formularios`: erro no campo em todo formulário, botões das janelas e "Cancelar" na "Nova transação".
- `lancamentos`: "Desfazer" em toda exclusão da conta.
- `resumo-calendario-abas`: período no endereço.

## Impact

- **Front-End**: janelas, formulários, `BotaoVoltar`, `exclusaoComDesfazer`, `SeletorPeriodo` e as páginas citadas.
- **Back-End, banco e privacidade**: nada muda, e não há script para rodar.

## Fora do escopo

- Segurar para excluir uma transação, que foi escolha do Cauã.
- A prévia das parcelas no cadastro, que continua mostrando o valor que a pessoa está digitando.
- A exclusão da própria conta e as ações da página Usuários, que não têm volta.
- Aparência e textos, que estão em `mesmo-visual-e-textos`.
