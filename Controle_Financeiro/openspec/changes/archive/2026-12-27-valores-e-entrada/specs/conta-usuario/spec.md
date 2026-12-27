## ADDED Requirements

### Requirement: Motivo da falha no login
A tela de login SHALL mostrar "Credenciais inválidas" só quando a API recusar o e-mail ou a senha. Sem resposta da API, ou com erro interno dela, a tela SHALL mostrar "O Octapod não respondeu. Tente de novo em alguns minutos.".

#### Scenario: Senha errada
- **WHEN** a API responde 401
- **THEN** a tela mostra "Credenciais inválidas"

#### Scenario: API fora do ar
- **WHEN** a API não responde ou responde 500 ou mais
- **THEN** a tela diz que o Octapod não respondeu e não fala em credenciais

### Requirement: Mostrar a senha
Todo campo de senha SHALL ter um botão que mostra e esconde o texto digitado. A senha SHALL começar escondida, o botão MUST funcionar pelo teclado e pelo leitor de tela, e acioná-lo MUST NOT enviar o formulário.

#### Scenario: Conferir o que digitou
- **WHEN** a pessoa digita a senha e aciona "Mostrar senha"
- **THEN** o texto aparece, o que foi digitado continua no campo, e o botão passa a ser "Esconder senha"

### Requirement: Campos reconhecidos pelo gerenciador de senhas
Os campos de e-mail e senha do login e do cadastro SHALL informar ao navegador o que são. No cadastro, a senha MUST ser informada como nova.

#### Scenario: Login com a senha salva
- **WHEN** a pessoa tem a senha salva no navegador e abre o login
- **THEN** o campo de e-mail está marcado como usuário e o de senha como senha atual
