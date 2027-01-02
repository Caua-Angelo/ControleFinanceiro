# 🐙 Octapod

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)
![.NET](https://img.shields.io/badge/.NET-11.0-512BD4?logo=dotnet)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178C6?logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss)

Site de controle financeiro pessoal. Reúne receitas, despesas, investimentos, cartões e compras parceladas, e mostra para onde o dinheiro vai em cada mês.

**Acesse:** https://octapod.com.br

## ✨ Funcionalidades

**Dia a dia**

- Visão geral do mês, com totais, calendário de transações, evolução e gastos por categoria com os limites.
- Cadastro de receitas, despesas e investimentos em 33 categorias prontas.
- Transações que se repetem todo mês, como salário e aluguel, criadas sozinhas.
- Criação e edição pelo dia do calendário ou pela lista, com busca por descrição, ativo ou valor, filtro de categoria e ordem por data ou valor.
- "Salvar e adicionar outra" para lançar várias seguidas e "Duplicar" para repetir uma transação antiga.
- Dinheiro devolvido (estorno ou reembolso): a despesa marcada como devolução diminui os gastos da categoria, e "Registrar devolução" na lista e no calendário já abre com os dados da compra.
- "Desfazer" por alguns segundos depois de excluir uma transação, um cartão, uma compra parcelada, uma meta, uma repetição ou um pagamento da fatura.
- Selecionar várias transações para excluir de uma vez ou trocar a categoria.
- Valores que se formatam ao digitar, como nos apps de banco, e erros mostrados no próprio campo.
- Importação de extrato do banco em OFX ou CSV, com conferência antes de gravar. O estorno na fatura do cartão vem como devolução, na categoria da compra.

**Cartões**

- Fatura de cada mês, com o dia de pagamento ajustado para dia útil e quanto dela foi para cada categoria.
- Compras parceladas, com as parcelas geradas sozinhas, marcadas como pagas ou reabertas.
- "Paguei a fatura", inteira ou uma parte, também antes do vencimento. O pagamento não vira despesa.
- Limite do cartão, opcional, com o usado e o disponível. Pagar a fatura libera o limite na hora.
- Estorno no cartão abate a fatura em que caiu. O que passar da fatura vira crédito na seguinte do mesmo cartão.
- Lembrete por e-mail 3 dias antes de pagar cada fatura com algo em aberto. Pode ser desligado no Perfil ou pelo link do próprio e-mail.

**Planejamento e análise**

- Limites de gasto em valor ou em % da receita, no total e por categoria.
- Metas de economia que avançam com a sobra de cada mês.
- Aba Análise, com médias, hábitos de gasto, e o que mudou no último mês.
- Aba Investimentos, com a sua carteira e o preço atual de cada ativo, quanto ela rendeu, o lucro de cada venda, os proventos recebidos e a receber, onde o dinheiro foi investido e uma simulação do patrimônio ou dos proventos em que você escolhe o valor inicial, o aporte, o tempo, a variação, os dividendos por ano e o reinvestimento.
- Resumo anual para ajudar na declaração do imposto de renda.
- Baixar as transações em Excel ou PDF.

**Conta e uso**

- Login com e-mail e senha ou pelo Google, com duração de 2 ou 30 dias.
- Confirmação de e-mail, recuperação e troca de senha.
- Página aberta que mostra o que o site faz, em [octapod.com.br/conheca](https://octapod.com.br/conheca).
- Página de contato, aberta também para quem não tem conta, em [octapod.com.br/contato](https://octapod.com.br/contato).
- Visão geral logo depois de entrar, com os primeiros passos para quem acabou de criar a conta.
- Página Usuários, só para quem cuida do site, que lista as contas com o último acesso, envia o link de confirmação ou de nova senha e permite desconectar, bloquear ou excluir uma conta, sem mostrar valores nem lançamentos.
- Exclusão da conta com todos os dados e página de política de privacidade.
- Modo escuro, botão para esconder os valores e instalação como aplicativo no celular.
- Moeda escolhida no Perfil: real, dólar americano, euro ou libra esterlina. Muda só o símbolo, sem converter os valores, e o Imposto de Renda continua em reais.

## 📋 Regras de negócio

- Os valores de transações e compras parceladas devem ser maiores que zero.
- Uma transação é **Receita**, **Despesa** ou **Investimento**, e a categoria precisa ser do mesmo tipo.
- As categorias são fixas e iguais para todas as contas: 20 de despesa, 7 de receita e 6 de investimento.
- A descrição da transação tem de 3 a 100 caracteres, e a data pode ser de até 5 anos à frente. Compra parcelada e importação de extrato não aceitam data futura.
- Só despesas podem ser lançadas em um cartão.
- Só despesas podem ser marcadas como dinheiro devolvido. A devolução não se parcela nem se repete, abate os gastos pela mesma regra de mês e de fatura das compras, e os totais nunca ficam abaixo de zero.
- Investimentos e receitas da categoria Vendas aceitam a quantidade, com até 8 casas. Com a quantidade em todas as compras e vendas de um ativo, o site calcula o preço médio, e a venda conta só o lucro em Receitas e tira o custo de Investimentos. Sem ela, a venda conta inteira como receita. O Imposto de Renda continua com o valor vendido.
- A carteira usa o último preço da B3 (ações, fundos imobiliários, ETFs e BDRs), fornecido pela [brapi](https://brapi.dev). A API busca a lista inteira no máximo a cada 30 minutos durante o pregão e a guarda para todas as contas, sem enviar nenhum dado delas. Ativo sem preço ou sem quantidade conta pelo valor pago. Contas em outra moeda não mostram o preço atual.
- A rentabilidade da carteira soma a variação do preço, os proventos recebidos e o lucro das vendas dos ativos que você ainda tem.
- Compras parceladas exigem um cartão e têm de 2 a 60 parcelas. Depois que uma parcela é paga, só a descrição e a categoria podem mudar.
- O pagamento de uma fatura não passa do que falta pagar nem tem data depois de hoje. O limite usado soma o que falta das faturas cujo dia de pagar ainda não chegou, com todas as parcelas futuras. Faturas vencidas e compras com data futura não ocupam o limite.
- O lembrete da fatura vai só para contas com e-mail confirmado, uma vez por fatura, e soma as compras como a aba Cartões. As faturas que se pagam no mesmo dia vão num e-mail só. A API confere de hora em hora, das 8h às 20h de Brasília; se não deu para enviar no dia, ele sai depois, até o dia de pagar.
- Cada conta só vê e altera os próprios dados. Quem cuida do site vê também os dados de cadastro das contas e quantos lançamentos cada uma tem, mas não o que foi lançado.
- Conta bloqueada sai de todos os aparelhos, não entra por senha nem pelo Google e não recebe lembrete, mas os dados continuam guardados. Trocar a senha não desbloqueia. Excluir a conta de outra pessoa exige o e-mail dela e a senha de quem cuida do site. A conta do dono fica fora dessas ações.
- O último acesso guarda só o dia, no horário de Brasília.
- O link enviado pela página Usuários vai só para o e-mail da conta e conta nos mesmos limites dos pedidos da pessoa.
- O cadastro recusa e-mails já existentes e exige senha com pelo menos 8 caracteres.
- Entrar pelo Google liga a conta que já tem o mesmo e-mail ou cria uma sem senha. Na primeira vez, a senha que a conta tinha deixa de valer e os outros logins caem. A senha nova é criada pelo Perfil.
- Só usa o site quem confirmou o e-mail. O link vale por 24 horas, e uma conta nova que não confirma em 7 dias é apagada. Cada conta recebe até 3 links por hora e 5 por dia, e cada IP faz até 20 cadastros e pedidos de link por dia.
- Trocar ou redefinir a senha cancela a troca de e-mail que ainda não foi concluída.
- A mensagem de contato chega por e-mail a quem cuida do site e não fica no banco. São até 5 por IP a cada 15 minutos e 50 por dia no total.
- Cada conta pode ter até 10.000 transações, 500 compras parceladas, 100 transações que se repetem, 30 cartões, 20 metas e 2.000 pagamentos de fatura. Excluir ou trocar a categoria de várias transações vale para até 500 de cada vez.

As regras completas de cada tela ficam em [`Controle_Financeiro/openspec/specs`](Controle_Financeiro/openspec/specs).

## 🛠️ Tecnologias

### ⚙️ Backend

- .NET 11 e ASP.NET Core Web API
- Entity Framework Core 11 e PostgreSQL (Npgsql)
- JWT Bearer e BCrypt
- Serilog e Swagger
- xUnit, FluentAssertions e WebApplicationFactory para testes

### 💻 Frontend

- React 19, TypeScript 7 e Vite 8
- React Router, Axios e Day.js
- Tailwind CSS 4, Recharts e React Hot Toast
- jsPDF e write-excel-file para exportar
- Vitest, Testing Library, Lighthouse e ESLint com `jsx-a11y` para testes e qualidade

## 🏗️ Arquitetura e estrutura

O backend separa responsabilidades em projetos:

- `ControleFinanceiro.API`: endpoints, configuração da aplicação e middleware.
- `ControleFinanceiro.Application`: serviços, DTOs, interfaces e mapeamentos.
- `ControleFinanceiro.Domain`: entidades, enums, contratos de repositório e validações.
- `ControleFinanceiro.Data`: contexto do Entity Framework, configurações, migrations, repositórios e serviço JWT.
- `ControleFinanceiro.Infraestructure`: registro de dependências.
- `ControleFinanceiro.Test`: testes unitários e de integração.

O frontend está em `Controle_Financeiro/Front-End/Controle_Financeiro/src` e organiza o código em páginas, componentes, serviços, tipos e utilitários.

```text
AGENTS.md                  regras para agentes de IA
Controle_Financeiro/
├── openspec/              regras atuais e propostas de mudança
├── Back-End/
│   ├── ControleFinanceiro.API/
│   ├── ControleFinanceiro.Application/
│   ├── ControleFinanceiro.Domain/
│   ├── ControleFinanceiro.Data/
│   ├── ControleFinanceiro.Infraestructure/
│   └── ControleFinanceiro.Test/
└── Front-End/
    └── Controle_Financeiro/
        ├── ferramentas/   etapas do build e medição do Lighthouse
        └── src/
            ├── Components/
            ├── Pages/
            ├── Services/
            ├── Types/
            ├── Utils/
            ├── routes/
            └── theme/
```

## 🔌 API

A API cuida das contas e do login, das transações, das transações que se repetem, dos cartões, das compras parceladas, dos limites e das metas. Os dados financeiros exigem login, e cada conta só acessa os próprios. As rotas estão no Swagger, que só abre em ambiente de desenvolvimento.

## ▶️ Executar localmente

### 📦 Pré-requisitos

- .NET 11 SDK
- Node.js 22.19 ou mais novo e npm
- PostgreSQL

### 🔧 Configurar e iniciar o backend

No PowerShell, a partir da raiz do repositório:

```powershell
cd Controle_Financeiro/Back-End/ControleFinanceiro.API
Copy-Item appsettings.Example.json appsettings.Development.json
```

Edite `appsettings.Development.json` e informe `ConnectionStrings:DefaultConnection` e os valores de `Jwt:Key`, `Jwt:Issuer` e `Jwt:Audience`. Não compartilhe nem versione credenciais reais.

O cadastro pede a confirmação do e-mail. Para testar sem SMTP, apague a seção `Email` do arquivo e escolha uma opção:

- `"Email": { "From": "teste@exemplo.com", "PickupDirectory": "emails" }` grava cada e-mail como arquivo `.eml` na pasta, com o link dentro. Um programa de e-mail abre o arquivo com o visual que a pessoa recebe;
- `"ConfirmacaoEmail": { "Obrigatoria": false }` desliga a confirmação.

A partir da pasta `Controle_Financeiro/Back-End`, aplique as migrations e inicie a API:

```powershell
dotnet ef database update --project ControleFinanceiro.Data --startup-project ControleFinanceiro.API
dotnet run --project ControleFinanceiro.API
```

O perfil HTTPS da API usa `https://localhost:7244` e `http://localhost:5230`. Em ambiente de desenvolvimento, o Swagger fica disponível em `https://localhost:7244/swagger`.

### 🖥️ Configurar e iniciar o frontend

Em outro terminal, a partir da raiz do repositório:

```powershell
cd Controle_Financeiro/Front-End/Controle_Financeiro
npm install
```

Configure a variável `VITE_API_URL` com a URL base da API, por exemplo `https://localhost:7244/api`, e inicie o servidor:

```powershell
$env:VITE_API_URL = "https://localhost:7244/api"
npm run dev
```

O Vite disponibiliza a aplicação em `http://localhost:5173` por padrão. O frontend deve apontar para a mesma base usada pela API; as origens locais configuradas para CORS incluem as portas 5173 e 5174 e só valem fora da produção. O build libera chamadas apenas para o endereço de `VITE_API_URL`; um serviço externo novo precisa entrar em `ferramentas/politicaDeConteudo.ts`.

## 🧪 Testes

A partir da pasta `Controle_Financeiro/Back-End`:

```powershell
dotnet test ControleFinanceiro.sln
```

Os testes de integração usam um banco em memória. Os de migration precisam de um Postgres descartável, porque apagam o que houver nele, e são pulados sem a variável `TEST_POSTGRES_CONNECTION`. O CI roda todos.

A partir da pasta `Controle_Financeiro/Front-End/Controle_Financeiro`:

```powershell
npm test
npm run lint
npm run lighthouse
```

O lint inclui as regras de acessibilidade do `jsx-a11y`. O `npm run lighthouse` precisa do Chrome instalado: ele monta o site, confere se há textos sobrepostos nos gráficos da Análise e dos Investimentos, mede oito telas com dados fictícios e falha se uma nota ficar abaixo do mínimo definido em `ferramentas/lighthouse/notas.ts`. O CI roda os três em todo pull request.

## 🤝 Como contribuir

Toda mudança começa por uma proposta do OpenSpec e entra na `main` por pull request, com o CI verde. As regras completas estão no [`AGENTS.md`](AGENTS.md).

## 🔐 Configurações e observações

- `appsettings.Example.json` é um modelo de configuração. Crie localmente `appsettings.Development.json` com valores próprios.
- O frontend guarda o token JWT no `localStorage` e envia-o no cabeçalho `Authorization: Bearer` nas chamadas autenticadas.
- `ConfirmacaoEmail:Obrigatoria` (padrão `true`) exige o e-mail confirmado. Com `false`, ninguém é bloqueado; use em produção só se o envio de e-mails parar.
- `Email:ReplyTo` (opcional) define para onde vão as respostas dos e-mails. Preencha quando o remetente não tiver caixa de entrada.
- Os e-mails usam a imagem `public/emails/polvo.png`, buscada no endereço de `Frontend:BaseUrl`.
- `ConfirmacaoEmail:LimiteDiario` (padrão `200`) limita os e-mails de confirmação em 24 horas, para sobrar cota do provedor para a recuperação de senha. `ConfirmacaoEmail:MaxPorContaPorDia` (padrão `5`) e `LimitesAcesso:ConfirmacoesPorIpPorDia` (padrão `20`) limitam cada conta e cada IP.
- `LembretesVencimento:TetoDiario` (padrão `100`) limita os e-mails de lembrete da fatura por dia; o que passar fica para o dia seguinte. Ele só sai com SMTP configurado e, fora de produção, só com `LembretesVencimento:Ligado` igual a `true`, porque a API local pode apontar para o banco de produção; em produção, `false` desliga o envio. O link de desligar o lembrete é assinado com a chave `Jwt:Key`.
- Cada conta pode fazer até 200 requisições por minuto, sendo no máximo 60 de gravação. Acima disso, a API responde 429.
- A API recusa com 413 pedidos com mais de 1 MB.
- O login pelo Google precisa de um cliente OAuth do tipo "Aplicativo da Web", com `<endereço do site>/entrar-google` como URI de redirecionamento. A API lê `Google:ClientId` e `Google:ClientSecret` (ou `Google__ClientId` e `Google__ClientSecret`), e o site lê `VITE_GOOGLE_CLIENT_ID` no build. Sem eles, o botão não aparece e o resto funciona igual. A chave secreta fica só na API.
- A chave da brapi é opcional (`Brapi:Chave`, ou a variável `Brapi__Chave`). Hoje a lista de preços responde sem ela.
- Os limites por conta podem ser mudados por variável de ambiente: `LimitesUso__RequisicoesPorMinuto`, `LimitesUso__GravacoesPorMinuto`, `LimitesUso__Transacoes`, `LimitesUso__ComprasParceladas`, `LimitesUso__Cartoes`, `LimitesUso__Recorrencias`, `LimitesUso__Metas`, `LimitesUso__PagamentosFatura` e `LimitesUso__TransacoesPorLote`.
- Swagger é ativado fora de produção.

## 👤 Autor

Desenvolvido por **Cauã Angelo Santos Lopes**.

- 📧 Email: [cauasantosangelo@gmail.com](mailto:cauasantosangelo@gmail.com)
- 💼 LinkedIn: [Cauã Angelo](https://www.linkedin.com/in/cau%C3%A3-angelo-santos)
- 🐙 GitHub: [Caua-Angelo](https://github.com/Caua-Angelo)
