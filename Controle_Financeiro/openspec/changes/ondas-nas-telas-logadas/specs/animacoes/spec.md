## ADDED Requirements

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

## MODIFIED Requirements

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
