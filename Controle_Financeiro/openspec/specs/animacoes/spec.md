# animacoes Specification

## Purpose

Definir as animações das telas (totais que contam, cards que entram, títulos em degradê e fundo aurora) e quando elas não acontecem.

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
Os cards das telas SHALL subir e aparecer, uma vez, quando entram na tela. Depois da entrada, listas e dicas abertas MUST continuar por cima dos cards vizinhos.

#### Scenario: Card abaixo da tela
- **WHEN** a pessoa rola até um card que ainda não tinha aparecido
- **THEN** o card sobe e aparece nesse momento

### Requirement: Títulos em degradê
Os títulos de telas, cards e janelas SHALL aparecer em degradê com cores da paleta. Todas as cores do degradê MUST ter contraste de pelo menos 4,5:1 com o fundo.

#### Scenario: Título em card escuro
- **WHEN** a pessoa abre a aba "Cartões"
- **THEN** "Fatura do mês" aparece em degradê claro sobre o cabeçalho escuro

### Requirement: Fundo aurora
As telas logadas e as de login, cadastro, senha, confirmação de e-mail, versão e página não encontrada SHALL ter luzes roxas e azuis atrás do conteúdo. O fundo MUST NOT receber cliques nem ser lido por leitores de tela. Sem suporte do navegador, SHALL ficar o azul da paleta.

#### Scenario: Tela de login
- **WHEN** a pessoa abre o login
- **THEN** as luzes se movem devagar atrás do formulário

### Requirement: Movimento reduzido
Quando a pessoa desligou as animações no aparelho, os totais e os cards SHALL aparecer direto no estado final, e o degradê e a aurora SHALL ficar parados.

#### Scenario: Animações desligadas no Windows
- **WHEN** "Efeitos de animação" está desligado e a pessoa abre a Análise
- **THEN** os cards e os valores finais já aparecem, sem movimento
