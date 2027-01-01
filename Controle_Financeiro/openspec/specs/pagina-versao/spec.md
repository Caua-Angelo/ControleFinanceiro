# pagina-versao Specification

## Purpose

Mostrar ao dono, em um lugar só, se a última mudança já está em produção.

## Requirements

### Requirement: Acesso só do dono
A versão da API SHALL ser informada só à conta cujo e-mail está em `Admin:Email`. Para as outras contas, ou sem essa configuração, a API MUST responder 404 e a tela MUST mostrar "Página não encontrada".

#### Scenario: Outro usuário
- **WHEN** outra conta abre `/versao`
- **THEN** a tela mostra "Página não encontrada" e nenhuma versão

#### Scenario: Sem login
- **WHEN** alguém sem login abre `/versao`
- **THEN** a tela vai para o login

### Requirement: Situação do site e da API
A página SHALL mostrar a última mudança da main e, para o site e a API, a mudança publicada e se ela está atualizada. A página MUST NOT dizer que está tudo em produção se não conseguiu conferir.

#### Scenario: API ainda publicando
- **WHEN** a main tem uma mudança recente do back-end que a API ainda não tem
- **THEN** a página mostra "A API ainda não atualizou" e confere de novo a cada 15 segundos

#### Scenario: Publicação que falhou
- **WHEN** a mudança está na main há mais de 15 minutos e a API ainda não a tem
- **THEN** a página avisa que a publicação pode ter falhado e indica o painel do Render

#### Scenario: Tudo publicado
- **WHEN** o site e a API têm as últimas mudanças da main
- **THEN** a página mostra "Tudo em produção"

### Requirement: Volta para a Visão geral
A página `/versao` SHALL mostrar o ícone do Octapod como um link que abre a Visão geral.

#### Scenario: Voltar pelo ícone
- **WHEN** o dono clica no ícone do Octapod em `/versao`
- **THEN** a Visão geral é aberta

### Requirement: Versão no menu da conta
O menu da conta, no cabeçalho, SHALL mostrar "Versão" entre "Usuários" e "Sair" em todas as telas logadas. Ele abre `/versao` e só aparece para a conta cujo e-mail está em `Admin:Email`. Para as outras contas, ou se a consulta falhar, "Versão" MUST NOT aparecer, e nenhum aviso de erro é mostrado.

#### Scenario: Dono
- **WHEN** a conta do dono abre o menu da conta e clica em "Versão"
- **THEN** a página `/versao` é aberta

#### Scenario: Outra conta
- **WHEN** outra conta abre o menu da conta
- **THEN** aparecem só "Perfil", "Contato" e "Sair"
