# Regras atuais: transações, categorias e cartões

## Como ler este documento

Este documento registra o comportamento observável no código atual, não uma decisão de produto aprovada. “Confirmado” significa que há implementação correspondente no domínio, serviço, repositório, configuração do banco ou teste indicado. Uma regra implementada pode ainda ser um defeito ou uma decisão que precisa de validação.

As rotas mencionadas exigem autenticação JWT. O usuário associado às operações é obtido da claim `NameIdentifier`; o cliente não escolhe o proprietário informando um `UsuarioId` nesses DTOs.

## Transações

### Confirmado no código

- Uma transação tem descrição, valor, tipo (`Receita` ou `Despesa`), data, categoria e usuário; cartão é opcional.
- A descrição é aparada nas extremidades e deve ter de 3 a 100 caracteres. São aceitas letras e números Unicode, espaços e os caracteres `. , ( ) -`. Outros caracteres são rejeitados.
- O valor precisa ser maior que zero. O banco armazena o valor com precisão `decimal(18,2)`.
- O tipo precisa corresponder a um valor definido no enum: `Receita` ou `Despesa`.
- A data não pode ser `default(DateOnly)`. Não há validação de data futura no modelo de domínio.
- Usuários menores de 18 anos, calculados em relação à data atual do servidor, só podem registrar despesas.
- Despesas aceitam categorias com finalidade `Despesa` ou `Investimento`. Receitas aceitam somente `Receita`.
- A categoria escolhida precisa ser global (`UsuarioId == null`) ou pertencer ao usuário autenticado. Um cartão informado precisa pertencer a esse usuário.
- Consultar, editar e excluir por ID verifica a propriedade da transação. A listagem consulta apenas transações do usuário autenticado.
- Excluir uma categoria ou cartão referenciado é restringido pelas FKs. Excluir um usuário está configurado para remover suas transações em cascata.
- As operações estão nas rotas `/api/transacoes`: listar, buscar por ID, criar, atualizar e excluir.

### Dúvidas que afetam mudanças futuras

- Cartão deve ser permitido também em uma transação do tipo receita? O domínio atual permite.
- Transações podem ter data futura? E há limite de retroatividade?
- A idade deve ser avaliada pela data atual ou pela data da transação? A implementação usa a data atual.
- A categoria `Investimento` representa uma despesa, uma movimentação própria ou ambos? O domínio permite seu uso em despesas; o resumo financeiro classifica investimentos pela finalidade da categoria.
- A descrição deve aceitar outros sinais, como `+`, `/`, `&` e `:`?
- A regra de valor positivo deve permitir zero em algum cenário? O código não permite.
- Ao excluir cartão ou categoria relacionados, o produto deve bloquear a operação, remover o vínculo, ou excluir também os registros dependentes?

## Categorias

### Confirmado no código

- Uma categoria tem descrição e finalidade: `Despesa`, `Receita` ou `Investimento`.
- A descrição é aparada e deve ter de 3 a 60 caracteres. São aceitas letras e números Unicode, espaços, hífen e parênteses.
- Categorias podem ser globais (sem `UsuarioId`) ou pertencer a um usuário. A listagem e a busca retornam as globais e as do usuário autenticado.
- Ao criar categoria pela API, o serviço associa o usuário autenticado. Não há campo de proprietário no DTO de entrada.
- Categorias globais não podem ser editadas ou excluídas pelo serviço. Categorias próprias podem ser editadas; o serviço bloqueia a exclusão quando encontra transações associadas.
- As rotas `/api/categorias` permitem listar, buscar, criar, editar e excluir, sempre sob autenticação.
- O relacionamento de transação com categoria tem exclusão restrita no banco. O mapeamento do banco limita a descrição a 100 caracteres, enquanto o domínio limita a 60.
- Compras parceladas também carregam `CategoriaId`. O fluxo de compra parcelada aceita categoria global ou do usuário e rejeita categoria privada de outro usuário.
- Não encontrei uma regra de unicidade para descrição/finalidade de categoria.

### Dúvidas que afetam mudanças futuras

- Categorias globais são um catálogo fixo administrado por quem? Como são criadas e atualizadas no ambiente real?
- Duas categorias do mesmo usuário podem ter a mesma descrição e finalidade?
- Categorias podem ser reclassificadas enquanto transações ou compras parceladas usam a categoria? O que deve acontecer com os totais históricos?
- A exclusão de categoria deve considerar compras parceladas além de transações simples? O serviço verifica `Transacoes`; a relação de compra parcelada também precisa ser considerada na decisão.
- A exclusão deve ser bloqueada quando existe uso, ou deve haver substituição/reclassificação dos registros?
- O limite de 60 caracteres é o desejado? O limite de persistência está divergente (100).

## Cartões

### Confirmado no código

- Um cartão pertence a um usuário e tem nome, imagem, dia de fechamento e dia de vencimento.
- O nome é aparado, obrigatório e limitado a 30 caracteres no domínio. A imagem é aparada e obrigatória, sem validação de formato ou catálogo no domínio.
- Dia de fechamento e dia de vencimento devem estar entre 1 e 31. Não há regra que compare os dois dias.
- A criação associa o cartão ao usuário autenticado. Buscar/listar por ID filtra pelo proprietário; editar e excluir recebem o ID do usuário autenticado.
- Transações aceitam cartão opcional; compras parceladas exigem cartão e verificam que ele pertence ao usuário.
- O banco limita nome a 50 caracteres e imagem a 100, divergindo da regra de nome do domínio. Os vínculos de cartão com transação e compra parcelada usam exclusão restrita no banco.
- As rotas autenticadas são `/api/Cartao`: listar, buscar, criar, editar e excluir.

### Dúvidas que afetam mudanças futuras

- `Imagem` deve ser uma chave de um conjunto conhecido, um caminho local, uma URL ou outro formato? A interface sugere imagens predefinidas, mas o contrato da API aceita qualquer texto não vazio.
- O limite de nome desejado é 30 ou 50 caracteres?
- Como calcular fatura quando o dia do mês não existe (por exemplo, dia 31 em mês de 30 dias ou fevereiro)? O domínio do cartão só valida o intervalo 1–31; há lógica de fatura em outros serviços/telas que precisa ser confirmada antes de alterar isso.
- O dia de vencimento precisa ser posterior ao fechamento, inclusive quando a fatura vira para o mês seguinte?
- Um cartão usado em transações/compras parceladas pode ser apagado? A configuração atual tende a impedir a exclusão por FK restrita, mas o teste de integração cobre apenas cartão sem vínculos.
- Cartão pode ser associado a qualquer transação, inclusive receita, ou apenas a despesas?

## Suposições e pontos não confirmados

- **Suposição:** categorias com `UsuarioId == null` são o catálogo básico compartilhado. O filtro de leitura e o bloqueio de edição/exclusão sustentam essa interpretação, mas o código consultado não define quem mantém o catálogo nem seu ciclo de vida.
- **Suposição:** os dias de fechamento/vencimento alimentam o cálculo mensal de faturas. Os campos e a interface apontam para esse uso, mas esta especificação não documenta o algoritmo nem todos os casos de calendário.
- **Não confirmado:** qualquer formato de imagem além de string não vazia é realmente suportado ou seguro. A validação observada não restringe esquema, domínio nem caminho.
- **Não confirmado:** a exclusão de categoria com compra parcelada falha de maneira controlada. O serviço consulta transações, enquanto a compra parcelada também referencia categoria; é necessário confirmar o mapeamento efetivo e o comportamento do banco para esse cenário.
- **Não confirmado:** os testes existentes cobrem todos os limites e todos os casos de isolamento. Eles exercitam vários caminhos, mas esta análise não executou a suíte.

## Fontes consultadas

- Domínio: `Back-End/ControleFinanceiro.Domain/Models/Transacao.cs`, `Categoria.cs`, `Cartao.cs` e `CompraParcelada.cs`.
- Serviços: `Back-End/ControleFinanceiro.Application/Services/TransacaoService.cs`, `CategoriaService.cs`, `CartaoService.cs` e `CompraParceladaService.cs`.
- Persistência: `Back-End/ControleFinanceiro.Data/Repositories/TransacaoRepository.cs`, `CategoriaRepository.cs`, `CartaoRepository.cs` e `Back-End/ControleFinanceiro.Data/Context/ConfigurationTransacao.cs`, `ConfigurationCategoria.cs`, `ConfigurationCartao.cs`, `ConfigurationCompraParcelada.cs`.
- Contratos e endpoints: DTOs correspondentes em `Back-End/ControleFinanceiro.Application/DTO/` e controllers `TransacaoController.cs`, `CategoriaController.cs`, `CartaoController.cs` em `Back-End/ControleFinanceiro.API/Controllers/`.
- Testes consultados: `Back-End/ControleFinanceiro.Test/Unit/Domain/TransacaoTests.cs`, `CategoriaTests.cs`, `CartaoTests.cs` e testes de integração dos três controllers.
