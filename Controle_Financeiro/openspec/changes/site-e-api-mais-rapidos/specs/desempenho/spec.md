## ADDED Requirements

### Requirement: API acordada
A API SHALL ter um endereço público de verificação que responde sem login e sem consultar o banco. Esse endereço MUST ser chamado em intervalos menores que o tempo em que o servidor desliga por falta de uso.

#### Scenario: Site sem uso por mais de 15 minutos
- **GIVEN** ninguém usou o site na última hora
- **WHEN** a pessoa abre a Visão geral
- **THEN** a API responde sem a espera de ligar o servidor

#### Scenario: Verificação sem login
- **WHEN** o endereço de verificação é chamado sem token
- **THEN** a API responde com sucesso, sem conteúdo

### Requirement: Permissão do navegador guardada
A API SHALL informar ao navegador que a permissão dada ao site vale por 2 horas, para ele não pedir de novo antes de cada consulta.

#### Scenario: Segunda consulta ao mesmo endereço
- **GIVEN** o site consultou as transações há menos de 2 horas
- **WHEN** ele consulta as transações de novo
- **THEN** o navegador envia direto a consulta

### Requirement: Arquivos do site guardados no navegador
Os arquivos com hash no nome SHALL ficar guardados no navegador por 7 dias sem nova conferência. A página inicial MUST ser conferida a cada visita. Um arquivo que não existe mais MUST responder 404, e não a página do site.

#### Scenario: Segunda visita
- **WHEN** a pessoa volta ao site em menos de 7 dias, sem que ele tenha mudado
- **THEN** os arquivos com hash não são pedidos de novo

#### Scenario: Visita depois de uma publicação
- **WHEN** uma versão nova foi publicada
- **THEN** a página inicial traz os arquivos novos

### Requirement: Tema sem atrasar a página
O script que escolhe o modo claro ou escuro SHALL ir dentro da página, sem atrasar os outros arquivos nem mostrar o modo errado ao abrir.

#### Scenario: Abrir no modo escuro
- **GIVEN** a pessoa escolheu o modo escuro
- **WHEN** ela abre o site
- **THEN** a página já aparece escura
- **AND** nenhum arquivo separado é baixado para isso
