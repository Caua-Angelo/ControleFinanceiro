# Quickstart de validação: Investimento

Este guia deve ser usado depois de implementar a feature. Não foi executado durante a etapa de planejamento.

## Pré-requisitos

- PostgreSQL de desenvolvimento configurado com as credenciais locais do projeto.
- Banco PostgreSQL de teste dedicado e descartável, informado por `TEST_POSTGRES_CONNECTION` fora dos arquivos versionados. Nunca apontar essa variável para produção ou para o banco com dados pessoais.
- Confirmação explícita da limpeza do schema de teste: `TEST_POSTGRES_ALLOW_SCHEMA_RESET=I_UNDERSTAND_DROP_PUBLIC_SCHEMA`, também fornecida fora dos arquivos versionados.
- .NET SDK 10 e Node.js/npm instalados.
- Categorias disponíveis para as finalidades Despesa, Receita e Investimento.
- Usuários de teste autenticáveis; preparar também um usuário menor de 18 anos.

## Aplicar a migration

Na raiz do repositório, no PowerShell:

```powershell
dotnet ef database update --project Back-End/ControleFinanceiro.Data/ControleFinanceiro.Infra.Data.csproj --startup-project Back-End/ControleFinanceiro.API/ControleFinanceiro.API.csproj
```

Antes de executar em ambiente com dados importantes, tirar backup e registrar a contagem de linhas-alvo. A migration deve converter somente transações de tipo Despesa com categoria de finalidade Investimento e remover `CartaoId`; demais colunas e registros não podem mudar.

## Testar a migration

O teste de integração da migration deve usar uma base PostgreSQL isolada obtida por `TEST_POSTGRES_CONNECTION`, nunca a fixture EF InMemory usada pelos testes HTTP. Ele deve construir o schema até a migration anterior, inserir linhas alvo e não alvo, aplicar a migration e verificar:

- linhas alvo passam a tipo 3 e ficam sem `CartaoId`;
- `Id`, descrição, valor, data, categoria e proprietário dos alvos são preservados;
- despesas com outra finalidade permanecem iguais;
- aplicar a migration sem linhas alvo termina sem erro.
- tentar reverter a migration falha explicitamente e não reclassifica investimentos.

O teste deve limpar apenas seu banco de teste descartável. Não salvar a connection string em `appsettings`, código, documentação versionada ou logs.

## Reversão e recuperação

O `Down` da migration deve falhar explicitamente; não executar uma reversão que converta todos os investimentos em despesas, pois isso poderia reclassificar investimentos criados depois da migration. Antes de aplicar a migration em ambiente com dados, criar e validar um backup.

Se for necessário voltar à versão anterior da aplicação, primeiro restaurar o backup feito antes da migration e só então voltar o código. Se não for apropriado restaurar e descartar dados posteriores ao backup, corrigir para frente com uma nova migration. Não tentar baixar a migration com `dotnet ef database update`.

## Validação automatizada

Configurar `TEST_POSTGRES_CONNECTION` para um banco de teste descartável e executar os testes automatizados de domínio, integração da API e migration criados para esta feature:

```powershell
dotnet test Back-End/ControleFinanceiro.sln
```

Verificar também o build do frontend:

```powershell
Set-Location Front-End/Controle_Financeiro
npm run build
```

## Validação manual ponta a ponta

1. Iniciar API e frontend conforme os README locais; autenticar no navegador.
2. Criar um investimento com categoria de finalidade Investimento e data de hoje. Confirmar que é salvo, aparece como Investimento na lista/detalhes e continua após recarregar a página.
3. Repetir com data passada. Tentar uma data futura pela interface e diretamente no `POST`/`PUT`; confirmar rejeição nos dois casos.
4. Tentar salvar Investimento com categoria de Receita/Despesa e Despesa com categoria de Investimento; confirmar rejeição pela API.
5. Tentar associar cartão a Receita e Investimento pela API. Confirmar rejeição. Confirmar que cartão continua disponível em Despesa.
6. Criar Receita e Investimento com usuário menor de 18 anos. Confirmar aceitação quando os demais dados forem válidos.
7. Usar duas contas: confirmar que uma conta não pode consultar/alterar transação ou categoria privada da outra; confirmar que categoria global pode ser usada.
8. Consultar registros existentes antes e depois da migration: cada linha alvo passa a tipo 3, fica sem cartão e preserva identificador, descrição, valor, data, categoria e proprietário; linhas fora do predicado permanecem iguais.
9. Comparar totais e saldo apresentados antes/depois para o mesmo conjunto de dados. Confirmar que a implementação não alterou fórmulas ou a classificação financeira já existente.

## Resultados esperados

- O valor de API `tipo=3` é apresentado como Investimento e persistido sem colisão com Receita/Despesa.
- Validações de categoria, cartão, data e proprietário são aplicadas no servidor.
- A conversão de histórico cumpre SC-006 e é segura para zero ou várias linhas correspondentes.
- Nenhuma fórmula de saldo geral ou regra de faturas foi alterada.
