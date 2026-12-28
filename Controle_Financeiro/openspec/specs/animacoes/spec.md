# animacoes Specification

## Purpose

Definir as animações das telas (totais que contam, cards que entram, títulos em degradê, fundo aurora e fundo de ondas) e quando elas não acontecem.

## Requirements

### Requirement: Totais que contam
Os totais em destaque da Visão geral, da Análise, da fatura, do Imposto de renda e da janela de gastos da categoria SHALL contar até o valor quando aparecem na tela, em formato brasileiro. Quando o valor muda, a contagem SHALL partir do número que está na tela. O número final MUST ser exatamente o valor do total.

#### Scenario: Abrir a Análise
- **WHEN** a pessoa abre a aba "Análise" e o gasto médio é R$ 3.466,34
- **THEN** "Você gasta" conta de R$ 0,00 até R$ 3.466,34

#### Scenario: Trocar de mês
- **WHEN** Despesas mostra R$ 1.000,00 e a pessoa escolhe um mês com R$ 1.500,00
- **THEN** o total conta de R$ 1.000,00 até R$ 1.500,00

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos
- **THEN** o total mostra "R$ ••••", sem contar

### Requirement: Cards que entram
Os cards das telas SHALL subir, uma vez, quando entram na tela. Os que já estão na tela quando ela abre MUST estar visíveis desde o começo do movimento, se os dados deles já chegaram. Os que esperam os dados e os que estão mais abaixo SHALL aparecer aos poucos enquanto sobem. Depois da entrada, listas e dicas abertas MUST continuar por cima dos cards vizinhos.

#### Scenario: Card na tela ao abrir
- **GIVEN** os dados da última visita estão guardados neste navegador
- **WHEN** a pessoa abre a Visão geral
- **THEN** os cards que cabem na tela sobem já com o texto visível

#### Scenario: Primeira visita
- **GIVEN** não há dados guardados neste navegador
- **WHEN** a pessoa abre a Visão geral
- **THEN** os cards sobem e aparecem aos poucos

#### Scenario: Card abaixo da tela
- **WHEN** a pessoa rola até um card que ainda não tinha aparecido
- **THEN** o card sobe e aparece nesse momento

### Requirement: Títulos em degradê
Os títulos de telas, cards e janelas SHALL aparecer em degradê com cores da paleta. Todas as cores do degradê MUST ter contraste de pelo menos 4,5:1 com o fundo.

#### Scenario: Título em card escuro
- **WHEN** a pessoa abre a aba "Cartões"
- **THEN** "Fatura do mês" aparece em degradê claro sobre o cabeçalho escuro

### Requirement: Fundo aurora
As telas de login, cadastro, senha, confirmação de e-mail, versão e página não encontrada SHALL ter luzes roxas e azuis atrás do conteúdo. O fundo MUST NOT receber cliques nem ser lido por leitores de tela. Sem suporte do navegador, SHALL ficar o azul da paleta.

#### Scenario: Tela de login
- **WHEN** a pessoa abre o login
- **THEN** as luzes se movem devagar atrás do formulário

### Requirement: Movimento reduzido
Quando a pessoa desligou as animações no aparelho, os totais e os cards SHALL aparecer direto no estado final, e o degradê, a aurora e as ondas SHALL ficar parados.

#### Scenario: Animações desligadas no Windows
- **WHEN** "Efeitos de animação" está desligado e a pessoa abre a Análise
- **THEN** os cards e os valores finais já aparecem, sem movimento

### Requirement: Abas elásticas
Ao trocar de aba no Resumo, o fundo escuro SHALL esticar até a aba escolhida e se encolher nela. A pessoa SHALL poder arrastar o fundo até outra aba. Com movimento reduzido, o fundo SHALL mudar de aba sem animação. Os cantos do fundo SHALL ser arredondados em qualquer aba e em qualquer escala de tela.

#### Scenario: Trocar de aba
- **WHEN** a pessoa está na "Visão geral" e clica em "Análise"
- **THEN** o fundo escuro estica até "Análise" e se encolhe no lugar

#### Scenario: Arrastar
- **WHEN** a pessoa arrasta o fundo escuro da "Visão geral" até "Transações" e solta
- **THEN** a aba "Transações" abre

#### Scenario: Tela comum de computador
- **WHEN** a pessoa abre a aba "Transações" numa tela com escala de 100% ou 125%
- **THEN** o fundo da aba tem os quatro cantos arredondados

### Requirement: Meta enchendo
Cada meta SHALL ter um tanque com líquido na altura do percentual guardado. Com os valores escondidos, o tanque MUST NOT aparecer.

#### Scenario: Meta pela metade
- **WHEN** a meta tem 50% guardado
- **THEN** o líquido ocupa metade do tanque

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos
- **THEN** a meta aparece sem o tanque

### Requirement: Brilho nos cartões
Na aba "Cartões" e em Gerenciar cartões, um reflexo SHALL passar pela imagem do cartão uma vez quando ela aparece na tela e de novo quando o mouse entra nela. Com movimento reduzido, o reflexo MUST NOT aparecer.

#### Scenario: Passar o mouse
- **WHEN** a pessoa põe o mouse sobre a imagem de um cartão
- **THEN** o reflexo atravessa a imagem uma vez

### Requirement: Botões que reagem ao mouse
Com o mouse em cima, os botões SHALL mudar de um jeito fácil de notar e igual em todas as telas: subir um pouco e ganhar sombra ou contorno. As abas do Resumo SHALL ganhar fundo. Ao clicar, o botão SHALL afundar. Um botão desligado MUST NOT reagir. Com movimento reduzido, o botão MUST NOT sair do lugar.

#### Scenario: Botão roxo
- **WHEN** a pessoa passa o mouse em "Entrar"
- **THEN** o botão sobe um pouco, escurece e ganha uma sombra roxa

#### Scenario: Botão de contorno
- **WHEN** a pessoa passa o mouse na seta do mês ou no olhinho
- **THEN** o botão sobe um pouco e o contorno fica roxo

#### Scenario: Botão desligado
- **WHEN** a pessoa passa o mouse em "Limpar filtros" sem nenhum filtro escolhido
- **THEN** nada muda

### Requirement: Fundo de ondas nas telas logadas
As telas com o menu do site SHALL ter ondas em azul e roxo da paleta atrás do conteúdo, nos modos claro e escuro. O fundo MUST NOT receber cliques nem ser lido por leitores de tela. O texto que fica direto sobre as ondas MUST ter contraste de pelo menos 4,5:1 com o ponto mais claro delas.

#### Scenario: Abrir o Resumo
- **WHEN** a pessoa entra e abre o Resumo num aparelho com placa de vídeo
- **THEN** as ondas se movem devagar atrás dos cards

#### Scenario: Clicar num botão
- **WHEN** a pessoa clica num botão, link ou campo
- **THEN** o clique funciona e nenhuma onda sobe

### Requirement: Ondas só em aparelhos que aguentam
Sem placa de vídeo disponível para o navegador, as telas logadas SHALL mostrar a aurora no lugar das ondas. Com placa de vídeo, se a média passar de 40 ms por quadro, as ondas SHALL parar e ficar como imagem fixa.

#### Scenario: Sem placa de vídeo
- **WHEN** o navegador desenha os gráficos sem placa de vídeo
- **THEN** as telas logadas mostram a aurora

#### Scenario: Aparelho lento
- **WHEN** as ondas levam em média mais de 40 ms por quadro
- **THEN** elas param de se mover e continuam na tela

### Requirement: Barra da receita que enche
Ao aparecer, a barra da receita SHALL encher da esquerda para a direita, uma parte depois da outra, em menos de 2 segundos, e MUST NOT repetir a animação ao trocar de mês. Durante a animação, os balões SHALL continuar funcionando. Com movimento reduzido, a barra SHALL aparecer já cheia.

#### Scenario: Abrir a Visão geral
- **WHEN** a pessoa abre a Visão geral num mês com gasto, investimento e sobra
- **THEN** a barra enche com o gasto, depois com o investido e depois com o que sobrou

#### Scenario: Animações desligadas
- **WHEN** as animações do aparelho estão desligadas
- **THEN** a barra já aparece cheia, sem movimento
