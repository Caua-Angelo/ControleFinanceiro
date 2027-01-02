# avisos

## ADDED Requirements

### Requirement: Falha ao carregar com nova tentativa
Quando os dados de uma tela ou de um bloco não carregam, ele SHALL dizer o que não carregou e ter o botão "Tentar de novo", que busca de novo sem atualizar a página. A tela MUST NOT mostrar a mensagem de lista vazia nesse caso. Os últimos dados guardados SHALL continuar na tela.

#### Scenario: Cartões que não carregam
- **WHEN** a API falha ao abrir "Gerenciar cartões"
- **THEN** aparece "Não foi possível carregar os cartões." com "Tentar de novo", e não "Nenhum cartão cadastrado"

#### Scenario: Nova tentativa
- **WHEN** a pessoa clica em "Tentar de novo" e a API responde
- **THEN** o erro some e a lista aparece

### Requirement: Erro ao enviar fica na tela
Quando a API recusa ou não responde ao envio de um formulário, o motivo SHALL aparecer numa caixa de erro perto do botão de enviar, lida pelo leitor de tela, e SHALL ficar até a próxima tentativa. O que foi digitado MUST continuar nos campos, menos a senha quando a tela já a apaga. Ações sem formulário, como pausar uma repetição, continuam com o aviso rápido.

#### Scenario: Senha errada no login
- **WHEN** a pessoa tenta entrar com a senha errada
- **THEN** "E-mail ou senha incorretos." aparece acima do botão e continua lá até ela tentar de novo

#### Scenario: Erro numa janela
- **WHEN** a API recusa a meta nova
- **THEN** a janela continua aberta, com o motivo perto dos botões
