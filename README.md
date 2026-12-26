# 💰 Controle Financeiro

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)
![.NET](https://img.shields.io/badge/.NET-11.0-512BD4?logo=dotnet)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178C6?logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4-06B6D4?logo=tailwindcss)

Aplicação web para gerenciamento financeiro pessoal. Permite registrar receitas e despesas em categorias prontas, acompanhar cartões de crédito e controlar compras parceladas e suas faturas.

## ✨ Funcionalidades

- Cadastro e autenticação de usuários com JWT; as senhas são armazenadas com hash BCrypt.
- Cadastro, consulta, edição e exclusão de transações e cartões.
- 33 categorias fixas, iguais para todas as contas: 20 de despesa, 7 de receita e 6 de investimento.
- Transações associadas ao usuário autenticado, com descrição, valor, tipo, data, categoria e cartão opcional.
- Compras parceladas no cartão, com geração automática das parcelas e cálculo de vencimentos a partir dos dias de fechamento e vencimento.
- Marcação de parcelas como pagas e opção para reabri-las.
- Painel com resumo financeiro e consulta às faturas por mês e cartão.
- Validações de domínio e tratamento global de exceções na API.

## 📋 Regras de negócio

- Valores de transação e de compra parcelada devem ser maiores que zero.
- Usuários menores de 18 anos podem registrar somente despesas.
- Categorias possuem finalidade **Despesa**, **Receita** ou **Investimento**. Despesas aceitam categorias de Despesa ou Investimento; receitas aceitam somente categorias de Receita.
- Compras parceladas exigem um cartão do usuário e aceitam uma das categorias fixas; devem ter de 2 a 60 parcelas.
- A descrição de uma transação deve ter de 3 a 100 caracteres; datas são obrigatórias.
- O cadastro rejeita e-mails já existentes e exige senha com pelo menos 8 caracteres.
- Só usa o site quem confirmou o e-mail. Até lá, o site mostra um modal que não fecha e a API recusa as rotas com login. O link vale por 24 horas, e uma conta nova que não confirma em 7 dias é apagada.
- Cada conta pode ter até 10.000 transações, 500 compras parceladas e 30 cartões.

## 🛠️ Tecnologias

### ⚙️ Backend

- .NET 11 e ASP.NET Core Web API
- Entity Framework Core 11 e PostgreSQL (Npgsql)
- JWT Bearer e BCrypt
- Serilog e Swagger
- xUnit e ASP.NET Core WebApplicationFactory para testes

### 💻 Frontend

- React 19, TypeScript 7 e Vite 8
- React Router, Axios e Day.js
- Tailwind CSS 4, Recharts e React Hot Toast
- Vitest e Testing Library para testes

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
Controle_Financeiro/
├── Back-End/
│   ├── ControleFinanceiro.API/
│   ├── ControleFinanceiro.Application/
│   ├── ControleFinanceiro.Domain/
│   ├── ControleFinanceiro.Data/
│   ├── ControleFinanceiro.Infraestructure/
│   └── ControleFinanceiro.Test/
└── Front-End/
    └── Controle_Financeiro/
        └── src/
            ├── Components/
            ├── Pages/
            ├── Services/
            ├── Types/
            └── Utils/
```

## 🔌 Endpoints principais

As rotas abaixo representam as operações implementadas pelos controllers. As rotas de dados financeiros exigem autenticação JWT; login e cadastro são públicos.

| Recurso | Rota base | Operações |
| --- | --- | --- |
| Autenticação | `/api/auth` | `POST /login`, `POST /register`, `POST /esqueci-senha`, `POST /redefinir-senha`, `POST /confirmar-email`, `POST /enviar-confirmacao` (exige login) |
| Transações | `/api/transacoes` | `GET`, `GET /{id}`, `POST`, `POST /importar`, `PUT /{id}`, `DELETE /{id}` |
| Categorias | `/api/categorias` | `GET`, `GET /{id}` |
| Cartões | `/api/Cartao` | `GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| Compras parceladas | `/api/CompraParcelada` | `GET`, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| Parcelas | `/api/CompraParcelada/parcelas` | `PATCH /{id}/pagar`, `PATCH /{id}/reabrir` |
| Usuários | `/api/usuarios` | Consulte a documentação Swagger para as operações disponíveis. |

## ▶️ Executar localmente

### 📦 Pré-requisitos

- .NET 11 SDK
- Node.js 22.12 ou mais novo e npm
- PostgreSQL

### 🔧 Configurar e iniciar o backend

No PowerShell, a partir da raiz do repositório:

```powershell
cd Controle_Financeiro/Back-End/ControleFinanceiro.API
Copy-Item appsettings.Example.json appsettings.Development.json
```

Edite `appsettings.Development.json` e informe `ConnectionStrings:DefaultConnection` e os valores de `Jwt:Key`, `Jwt:Issuer` e `Jwt:Audience`. Não compartilhe nem versione credenciais reais.

O cadastro pede a confirmação do e-mail. Para testar sem SMTP, apague a seção `Email` do arquivo e escolha uma opção:

- `"Email": { "From": "teste@exemplo.com", "PickupDirectory": "emails" }` grava cada e-mail como arquivo `.eml` na pasta, com o link dentro;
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

Os testes de integração usam `WebApplicationFactory` e configuração de teste com provedor InMemory.

A partir da pasta `Controle_Financeiro/Front-End/Controle_Financeiro`:

```powershell
npm test
npm run lint
npm run lighthouse
```

O lint inclui as regras de acessibilidade do `jsx-a11y`. O `npm run lighthouse` precisa do Chrome instalado: ele monta o site, mede cinco telas com dados fictícios e falha se uma nota ficar abaixo do mínimo definido em `ferramentas/lighthouse/notas.ts`. O CI roda os três em todo pull request.

## 🔐 Configurações e observações

- `appsettings.Example.json` é um modelo de configuração. Crie localmente `appsettings.Development.json` com valores próprios.
- O frontend guarda o token JWT no `localStorage` e envia-o no cabeçalho `Authorization: Bearer` nas chamadas autenticadas.
- `ConfirmacaoEmail:Obrigatoria` (padrão `true`) exige o e-mail confirmado. Com `false`, ninguém é bloqueado; use em produção só se o envio de e-mails parar.
- `ConfirmacaoEmail:LimiteDiario` (padrão `200`) limita os e-mails de confirmação em 24 horas, para sobrar cota do provedor para a recuperação de senha.
- Cada conta pode fazer até 200 requisições por minuto, sendo no máximo 60 de gravação. Acima disso, a API responde 429.
- Os limites por conta podem ser mudados por variável de ambiente: `LimitesUso__RequisicoesPorMinuto`, `LimitesUso__GravacoesPorMinuto`, `LimitesUso__Transacoes`, `LimitesUso__ComprasParceladas` e `LimitesUso__Cartoes`.
- Swagger é ativado fora de produção.
- A documentação e as telas continuam em desenvolvimento; consulte os controllers e o Swagger para o contrato atualizado da API.

## 👤 Autor

Desenvolvido por **Cauã Angelo Santos Lopes**.

- 📧 Email: [cauasantosangelo@gmail.com](mailto:cauasantosangelo@gmail.com)
- 💼 LinkedIn: [Cauã Angelo](https://www.linkedin.com/in/cau%C3%A3-angelo-santos)
- 🐙 GitHub: [Caua-Angelo](https://github.com/Caua-Angelo)
