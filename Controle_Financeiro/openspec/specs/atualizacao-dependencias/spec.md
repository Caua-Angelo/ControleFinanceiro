# atualizacao-dependencias Specification

## Purpose

Manter as dependências do projeto atualizadas e avisar cedo sobre vulnerabilidades conhecidas, sem aplicar mudanças sem revisão.

## Requirements

### Requirement: Cobertura das dependências
O repositório SHALL configurar a verificação automática para todos os projetos NuGet, todos os projetos npm e os workflows do GitHub Actions.

#### Scenario: Projetos atuais cobertos
- **WHEN** a configuração é comparada com os projetos do repositório
- **THEN** a solução do back-end, cada pasta com `package.json` e os workflows estão cobertos

#### Scenario: Projeto novo sem cobertura
- **WHEN** alguém adiciona um projeto npm ou NuGet fora das pastas configuradas
- **THEN** o teste automatizado falha e informa qual pasta ficou de fora

### Requirement: Atualizações semanais agrupadas
A verificação de rotina SHALL ocorrer uma vez por semana. As atualizações minor e patch de um mesmo ecossistema MUST ser agrupadas, e as major MUST ficar em pull requests separados.

#### Scenario: Várias atualizações pequenas
- **WHEN** a verificação semanal encontra várias atualizações minor e patch de um ecossistema
- **THEN** elas chegam juntas em um pull request

#### Scenario: Atualização major
- **WHEN** a verificação semanal encontra uma versão major nova
- **THEN** ela chega em um pull request próprio

### Requirement: Correções de segurança separadas da rotina
As correções de vulnerabilidade SHALL ficar em grupos próprios, separadas das atualizações de rotina.

#### Scenario: Vulnerabilidade com correção disponível
- **WHEN** o GitHub detecta uma vulnerabilidade com correção e as atualizações de segurança estão ligadas no repositório
- **THEN** a correção chega em um pull request de segurança, sem misturar atualizações de rotina

### Requirement: Revisão antes do merge
A configuração MUST NOT aplicar atualizações automaticamente no `main`.

#### Scenario: Pull request aberto pelo Dependabot
- **WHEN** o Dependabot abre um pull request
- **THEN** os testes do CI rodam e o merge depende de uma pessoa

### Requirement: Imagem da API conferida no CI
O CI do back-end SHALL montar a imagem da API com o Dockerfile usado em produção, e uma falha nessa montagem MUST reprovar o PR.

#### Scenario: Pacote que quebra só dentro do Docker
- **WHEN** um PR atualiza um pacote que compila no CI, mas falha dentro do Docker
- **THEN** o check `build-and-test` falha e o PR não pode ser mesclado

### Requirement: Pacotes de teste fora da produção
Pacotes usados só em testes MUST NOT ser referenciados pelos projetos de produção.

#### Scenario: Pacote de teste em projeto de produção
- **WHEN** alguém adiciona o FluentAssertions a um projeto que não é o de testes
- **THEN** um teste automatizado falha

### Requirement: Verificação de tipos e lint do site
O build do site SHALL verificar os tipos antes de gerar os arquivos. O lint MUST usar uma versão do TypeScript aceita pelo typescript-eslint, mesmo que seja diferente da versão do build.

#### Scenario: Erro de tipo
- **WHEN** um arquivo do site tem um erro de tipo
- **THEN** o build falha e o check `build` reprova o PR

#### Scenario: Versão do TypeScript não aceita pelo lint
- **WHEN** o build usa uma versão do TypeScript que o typescript-eslint não aceita
- **THEN** o lint continua rodando com uma versão aceita

### Requirement: MediatR fora do back-end
Os projetos do back-end MUST NOT referenciar o MediatR, porque nenhum código o usa.

#### Scenario: MediatR adicionado de novo
- **WHEN** alguém adiciona o MediatR a um projeto do back-end
- **THEN** um teste automatizado falha

### Requirement: Versão mínima do Postgres
A API SHALL gerar SQL compatível com o Postgres 14 ou mais novo. Uma atualização do Npgsql MUST NOT aumentar essa versão mínima sem uma mudança explícita no código.

#### Scenario: Npgsql com outro padrão
- **WHEN** uma versão nova do Npgsql muda a versão do Postgres que ele usa por padrão
- **THEN** a API continua gerando SQL para o Postgres 14 ou mais novo

### Requirement: AutoMapper fora do back-end
Os projetos do back-end MUST NOT referenciar o AutoMapper, porque a licença dele pede uma chave renovada todo ano. As respostas da API SHALL ser montadas com código do próprio projeto.

#### Scenario: AutoMapper adicionado de novo
- **WHEN** alguém adiciona o AutoMapper a um projeto do back-end
- **THEN** um teste automatizado falha

#### Scenario: Respostas iguais
- **WHEN** o site consulta transações, categorias, cartões ou o usuário
- **THEN** a resposta tem os mesmos campos e valores de antes da troca

### Requirement: Versões principais que ainda não servem
O Dependabot MUST NOT abrir pull request de versão principal do ESLint, do `@eslint/js` e do `@types/node`. Cada exceção SHALL ter o motivo escrito na configuração.

#### Scenario: ESLint novo sem suporte do jsx-a11y
- **WHEN** sai uma versão principal do ESLint que o `eslint-plugin-jsx-a11y` não aceita
- **THEN** nenhum PR é aberto para ela

#### Scenario: Atualização pequena do ESLint
- **WHEN** sai uma versão minor ou patch do ESLint
- **THEN** ela continua chegando no grupo de rotina
