# Regras financeiras: código atual e decisões de produto

## Como ler este documento

Este arquivo separa duas coisas: o comportamento encontrado no código e as regras que você
confirmou para o produto. Algumas decisões ainda não estão implementadas. Elas orientam futuras
especificações e não devem ser tratadas como comportamento já disponível.

As operações de transações, categorias e cartões exigem autenticação. A API obtém o usuário da
claim do JWT, e os serviços/repositórios fazem verificações de propriedade.

## Comportamento observado no código atual

### Transações

- O tipo atual é `Receita` ou `Despesa`. Investimento existe como finalidade de categoria, mas não
  como tipo de transação.
- Descrição: aparada, de 3 a 100 caracteres; o domínio aceita letras/números Unicode, espaços e
  `. , ( ) -`.
- Valor maior que zero, persistido como `decimal(18,2)`. Data não pode ser vazia (`default`), mas o
  domínio não rejeita datas futuras nem impõe limite para datas passadas.
- Menores de 18 anos só podem criar despesas.
- Cartão é opcional e o modelo atual não limita o seu uso a despesas.
- Despesas aceitam categorias de finalidade `Despesa` ou `Investimento`; receitas aceitam somente
  finalidade `Receita`.
- Categorias globais e categorias do usuário autenticado podem ser vinculadas. Um cartão vinculado
  deve pertencer ao usuário autenticado.

### Categorias

> Desde dezembro de 2026 as categorias são fixas e ninguém cria, edita nem exclui. Vale `openspec/specs/categorias`.

- Finalidades atuais: `Despesa`, `Receita` e `Investimento`.
- Descrição: aparada, de 3 a 60 caracteres; letras/números Unicode, espaços, hífen e parênteses.
- Há categorias globais (`UsuarioId == null`) e categorias próprias. A API lista as globais e as do
  usuário autenticado. Categorias globais não podem ser editadas nem excluídas pelas rotas atuais.
- O serviço bloqueia a exclusão de categoria própria se encontrar transações simples vinculadas.
  Compra parcelada também possui categoria, mas a verificação do serviço não a inclui.
- Não foi encontrada uma regra de unicidade de categorias na aplicação.
- O limite de descrição é 60 caracteres no domínio e 100 no mapeamento do banco.

### Cartões e faturas

- Cartões pertencem a um usuário. Nome é aparado, obrigatório e limitado a 30 caracteres no domínio;
  imagem é aparada e obrigatória. O banco permite nome de até 50 e imagem de até 100 caracteres.
- Fechamento e vencimento aceitam dias de 1 a 31, sem validar relação entre eles no domínio.
- Transações simples podem usar cartão. Compras parceladas exigem cartão do mesmo usuário.
- O modelo atual não tem arquivamento de cartão nem status pago/pendente em transação simples. Parcelas
  de compra parcelada têm seu próprio status pago.

## Decisões de produto confirmadas na entrevista

### Transações

- Haverá três tipos: **Receita, Despesa e Investimento**. Investimento é um tipo próprio, não uma
  finalidade usada dentro de Despesa.
- O efeito de Investimento no saldo geral fica deliberadamente adiado para uma decisão futura.
- Cartão só pode ser associado a Despesa.
- Não aceitar lançamentos com data futura. Datas passadas são aceitas sem limite definido pelo
  produto.
- Remover a restrição atual que impede menores de 18 anos de registrar receitas e investimentos.
- Compra no cartão é contabilizada no mês da fatura. Exemplo confirmado: com fechamento em 3 de
  janeiro, uma compra em 4 de janeiro aparece na fatura e nas despesas de fevereiro.
- O status pago/pendente é da fatura inteira, por cartão e mês; não é um status individual de compra.
  Marcar a fatura como paga atualiza o status, sem criar uma segunda despesa. O status não se aplica
  a despesas sem cartão.

### Categorias

> Desde dezembro de 2026 as categorias são fixas e ninguém cria, edita nem exclui. Vale `openspec/specs/categorias`.

- Você cadastra categorias globais diretamente no banco; elas são compartilhadas e não são
  administradas pelos usuários pelas rotas normais.
- Receita, Despesa e Investimento usam categorias da finalidade correspondente.
- Não permitir categorias duplicadas para o mesmo usuário.
- Categoria própria pode ser editada mesmo em uso. Se sua finalidade mudar, os registros históricos
  passam a ser classificados pela nova finalidade.
- Não permitir excluir categoria própria enquanto estiver vinculada a transações simples ou compras
  parceladas. O sistema deve informar que é preciso remover os vínculos antes de excluir.

### Cartões

- Usar somente as imagens do catálogo que já existe no front-end.
- Não permitir excluir definitivamente um cartão: arquivá-lo. Cartão arquivado deixa de aparecer nas
  opções de novos lançamentos e continua visível no histórico.
- Se o dia configurado não existir no mês, usar o último dia daquele mês.
- Fechamento e vencimento não podem ser no mesmo dia.
- Interpretação a confirmar na especificação de faturas: quando o vencimento ocorre depois do
  fechamento, ambos ficam no mesmo mês; quando ocorre antes, o vencimento fica no mês seguinte.
  Exemplos já dados: fechamento dia 3 e vencimento dia 10 ficam em janeiro; dias iguais são inválidos.

## Decisão deliberadamente adiada

- **Investimento e saldo geral:** você decidirá mais adiante se Investimento reduz o saldo e como
  deve ser apresentado nos totais. Não presumir uma fórmula até essa decisão.

## Pontos para confirmar ao especificar as mudanças

- Como detectar duplicidade de categoria: comparação sem diferenciar maiúsculas/minúsculas,
  acentos ou outras normalizações.
- Se e como um cartão arquivado pode ser reativado.
- Confirmar a interpretação de mês de vencimento descrita acima ao detalhar o ciclo da fatura.
- Definir como o sistema obtém a data de referência para bloquear datas futuras, considerando o
  fuso horário do usuário/aplicação.

## Fontes consultadas

- Domínio: `Back-End/ControleFinanceiro.Domain/Models/Transacao.cs`, `Categoria.cs`, `Cartao.cs`,
  `CompraParcelada.cs` e `Parcela.cs`.
- Serviços: `Back-End/ControleFinanceiro.Application/Services/TransacaoService.cs`,
  `CategoriaService.cs`, `CartaoService.cs` e `CompraParceladaService.cs`.
- Persistência: repositórios e mapeamentos de entidades em
  `Back-End/ControleFinanceiro.Data/Repositories/` e
  `Back-End/ControleFinanceiro.Data/Context/`.
- Contratos e endpoints: DTOs e controllers correspondentes em
  `Back-End/ControleFinanceiro.Application/DTO/` e `Back-End/ControleFinanceiro.API/Controllers/`.
- Testes consultados: testes unitários de domínio e testes de integração dos controllers dessas
  entidades. A suíte não foi executada nesta revisão.
