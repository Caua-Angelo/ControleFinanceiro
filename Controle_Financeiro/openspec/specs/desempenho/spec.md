# desempenho Specification

## Purpose

Garantir que o Octapod abra rápido, principalmente no celular, baixando primeiro só o que a tela aberta precisa e mantendo o conteúdo no lugar enquanto o resto chega.

## Requirements

### Requirement: Primeiro carregamento leve
O site SHALL baixar de início só o que a tela aberta precisa. A biblioteca dos gráficos de barras, as janelas e as abas que não estão abertas MUST NOT atrasar a Visão geral. Elas SHALL ser baixadas logo depois que a tela aparece.

#### Scenario: Abrir o login
- **WHEN** a pessoa abre o login
- **THEN** o login aparece sem esperar pela biblioteca dos gráficos nem pelas telas menos usadas

#### Scenario: Abrir a aba Cartões
- **WHEN** a pessoa abre a aba Cartões depois de ver a Visão geral
- **THEN** a fatura e o gráfico aparecem

#### Scenario: Abrir uma aba ou janela
- **GIVEN** a Visão geral apareceu há alguns segundos
- **WHEN** a pessoa abre a aba Análise ou clica em "+ Nova transação"
- **THEN** ela aparece sem espera

### Requirement: Sinal de que o site está abrindo
Enquanto o app carrega, a página SHALL mostrar o polvo sobre o fundo azul, e nunca uma tela branca. O desenho do polvo MUST ir dentro da página, sem depender de outro arquivo.

#### Scenario: Internet lenta
- **WHEN** a pessoa abre o site com 4G lento
- **THEN** o polvo aparece antes da tela, sem esperar o código do site terminar de baixar

### Requirement: Site aberto durante uma publicação
Se um arquivo do site não existe mais porque uma versão nova foi publicada, a página SHALL recarregar para pegar a versão nova. Ela MUST NOT recarregar mais de uma vez por minuto.

#### Scenario: Abrir uma tela depois de uma publicação
- **GIVEN** o site estava aberto quando uma versão nova foi publicada
- **WHEN** a pessoa abre uma tela que ainda não tinha sido baixada
- **THEN** a página recarrega

### Requirement: Aba Transações sem espera
Com os dados da página já carregados, a aba Transações SHALL mostrar a lista na hora. Se os lançamentos tiverem chegado há mais de 1 minuto, ela SHALL buscá-los de novo ao ser aberta, sem esconder a lista.

#### Scenario: Abrir a aba pela Visão geral
- **GIVEN** a Visão geral já mostrou os dados
- **WHEN** a pessoa abre a aba Transações
- **THEN** a lista aparece sem "Carregando..."

#### Scenario: Lançamento feito em outro aparelho
- **GIVEN** o site está aberto no computador há mais de 1 minuto e a pessoa lançou um gasto pelo celular
- **WHEN** ela abre a aba Transações no computador
- **THEN** a lista aparece e, logo depois, ganha o gasto novo

#### Scenario: Falha ao atualizar
- **WHEN** a busca feita ao abrir a aba falha
- **THEN** a lista que já estava na página continua na tela
- **AND** a pessoa vê o aviso de erro

### Requirement: Uma busca por mudança
Depois de criar, editar, excluir ou pagar, o site SHALL buscar cada tipo de dado uma vez só, e a lista e os totais MUST mostrar os mesmos lançamentos. Uma resposta mais antiga MUST NOT substituir uma mais nova.

#### Scenario: Excluir uma transação
- **WHEN** a pessoa exclui uma transação na aba
- **THEN** ela sai da lista e dos totais com uma única busca de transações

#### Scenario: Resposta atrasada
- **GIVEN** uma busca começou antes de a pessoa excluir uma transação
- **WHEN** a resposta dela chega depois da busca feita ao excluir
- **THEN** a transação excluída não volta para a lista

### Requirement: Imagens de cartão leves
Cada imagem de cartão do site SHALL ter no máximo 15 KB, com a mesma aparência.

#### Scenario: Abrir a fatura
- **WHEN** a pessoa abre a aba Cartões
- **THEN** as imagens dos cartões aparecem como antes, com menos dados baixados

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

### Requirement: Abertura com os últimos dados
O Resumo SHALL mostrar na hora os dados da última visita neste navegador e SHALL atualizá-los quando a API responder. A tela MUST avisar enquanto os dados não estiverem atualizados.

#### Scenario: Abrir de novo
- **GIVEN** a pessoa já abriu o Resumo neste navegador e continua com a conta aberta
- **WHEN** ela abre o site
- **THEN** os números aparecem sem esperar a API, com o aviso "Atualizando..."
- **AND** quando a API responde, a tela mostra os dados novos e o aviso some

#### Scenario: Voltar ao Resumo
- **WHEN** a pessoa volta de outra tela para o Resumo
- **THEN** os números aparecem na hora

#### Scenario: API fora do ar
- **WHEN** a atualização falha
- **THEN** os últimos dados continuam na tela, com o dia e a hora deles

#### Scenario: Primeira visita
- **GIVEN** não há dados guardados neste navegador
- **WHEN** a pessoa abre o Resumo
- **THEN** a tela mostra "Carregando..." até a API responder

#### Scenario: Exportar e definir limites
- **WHEN** a API ainda não respondeu
- **THEN** os botões de exportar e de definir limites aparecem desligados

### Requirement: Dados guardados só enquanto a conta está aberta
Os dados guardados no navegador MUST ser apagados quando a pessoa sai, quando o login vence e quando a senha é redefinida neste navegador. Eles MUST NOT aparecer para outra conta.

#### Scenario: Sair
- **WHEN** a pessoa sai da conta
- **THEN** nenhum lançamento dela continua guardado no navegador

#### Scenario: Outra conta no mesmo navegador
- **GIVEN** há dados guardados de uma conta
- **WHEN** outra conta entra
- **THEN** ela não vê nenhum dado da anterior, nem por um instante

### Requirement: Respostas recentes reaproveitadas
Ao trocar de tela, o site SHALL reaproveitar as respostas da API com menos de 1 minuto, sem consultar de novo. Qualquer gravação MUST descartar as respostas guardadas. Elas MUST ficar só na memória da página e MUST ser descartadas ao sair.

#### Scenario: Ir e voltar entre telas
- **GIVEN** o Resumo recebeu os dados há menos de 1 minuto
- **WHEN** a pessoa abre Gerenciar cartões e volta ao Resumo
- **THEN** os números aparecem na hora e nenhuma consulta é feita

#### Scenario: Depois de uma mudança
- **WHEN** a pessoa cria, edita, exclui ou paga algo
- **THEN** a próxima tela busca os dados de novo

#### Scenario: Resposta com mais de 1 minuto
- **WHEN** a pessoa troca de tela mais de 1 minuto depois da última resposta
- **THEN** o site busca os dados de novo

#### Scenario: Importar extrato
- **WHEN** a pessoa abre a importação de extrato
- **THEN** o site busca os lançamentos de novo, para reconhecer os repetidos

#### Scenario: E-mail confirmado em outro aparelho
- **WHEN** a pessoa confirma o e-mail pelo celular e clica em "Já confirmei" no computador
- **THEN** o site confere com a API na hora

#### Scenario: Depois de uma falha
- **GIVEN** uma consulta falhou
- **WHEN** a pessoa troca de tela
- **THEN** o site tenta essa consulta de novo

### Requirement: Aviso de atualização visível
O aviso "Atualizando..." SHALL aparecer em uma etiqueta destacada no alto da tela, com um ícone girando, por pelo menos 1 segundo. Ele MUST NOT empurrar o conteúdo nem cobrir botões, e o ícone MUST ficar parado para quem prefere menos movimento.

#### Scenario: API responde rápido
- **WHEN** a API responde em menos de 1 segundo
- **THEN** os números mudam na hora e o aviso completa 1 segundo na tela

#### Scenario: Menos movimento
- **GIVEN** a pessoa pediu menos movimento no aparelho
- **WHEN** o aviso aparece
- **THEN** o ícone fica parado

### Requirement: Bibliotecas guardadas entre publicações
As bibliotecas usadas em todas as telas SHALL ficar num arquivo separado do código do site. Uma publicação que não muda essas bibliotecas MUST NOT fazer o navegador baixá-las de novo.

#### Scenario: Visita depois de uma publicação
- **GIVEN** a pessoa visitou o site há menos de 7 dias
- **WHEN** uma versão nova muda só o código do site e a pessoa volta
- **THEN** o navegador baixa o código novo e usa as bibliotecas que já tinha
