# instalar-no-celular Specification

## Purpose

Permitir usar o Octapod como aplicativo no celular e no computador, com o ícone da marca e sempre na versão publicada.

## Requirements

### Requirement: Instalar o Octapod como aplicativo
O site publicado SHALL poder ser instalado pelo menu do navegador no Android, no iPhone e no computador, com o nome "Octapod". Instalado, ele SHALL abrir no Resumo e em janela própria, sem a barra de endereço do navegador.

#### Scenario: Android
- **WHEN** a pessoa abre o site no Chrome do Android e escolhe a opção de instalar ou adicionar à tela inicial
- **THEN** o ícone "Octapod" aparece no celular
- **AND** ao tocar nele o site abre sem a barra de endereço

#### Scenario: iPhone
- **WHEN** a pessoa abre o site no Safari e escolhe "Adicionar à Tela de Início"
- **THEN** o nome sugerido é "Octapod"
- **AND** ao tocar no ícone o site abre sem a barra de endereço

#### Scenario: Sem login ativo
- **WHEN** a pessoa abre o aplicativo sem estar com o login ativo
- **THEN** aparece a tela de login, como no navegador

### Requirement: Ícone do aplicativo
O ícone do aplicativo SHALL ser o símbolo do Octapod, com o polvo inteiro visível em qualquer formato que o aparelho use.

#### Scenario: Ícone redondo no Android
- **WHEN** o celular mostra os ícones em círculo
- **THEN** o fundo preenche o círculo e o polvo aparece inteiro

#### Scenario: Tela de início do iPhone
- **WHEN** o ícone é adicionado no iPhone
- **THEN** aparece o polvo sobre o fundo escuro, sem bordas brancas ou transparentes

### Requirement: Versão sempre atual
O aplicativo instalado SHALL carregar a mesma versão publicada no site e MUST NOT guardar uma cópia própria para uso sem internet.

#### Scenario: Site atualizado
- **WHEN** uma versão nova é publicada e a pessoa fecha e abre o aplicativo
- **THEN** ela usa a versão nova, sem reinstalar
