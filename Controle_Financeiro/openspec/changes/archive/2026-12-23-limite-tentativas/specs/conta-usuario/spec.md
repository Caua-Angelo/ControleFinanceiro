# Spec Delta

## ADDED Requirements

### Requirement: Limite de tentativas no login e no cadastro
A API SHALL aceitar no máximo 10 tentativas de login e 5 de cadastro por IP a cada 15 minutos. Acima do limite, ela SHALL responder 429 com a mensagem "Muitas tentativas. Tente de novo em alguns minutos.", e a tela SHALL mostrar essa mensagem.

#### Scenario: Muitas tentativas de login
- **WHEN** o mesmo IP faz a 11ª tentativa de login em 15 minutos
- **THEN** a API responde 429, mesmo com a senha certa, e a tela mostra a mensagem de muitas tentativas

#### Scenario: Muitos cadastros
- **WHEN** o mesmo IP faz o 6º cadastro em 15 minutos
- **THEN** a API responde 429 e nenhuma conta é criada

### Requirement: Contagem separada por visitante
Os limites SHALL contar cada visitante pelo IP real informado pelo proxy. Um cabeçalho escrito pelo visitante MUST NOT zerar a contagem, e o limite de um IP MUST NOT bloquear outro.

#### Scenario: Visitante troca o X-Forwarded-For
- **WHEN** o mesmo IP muda o `X-Forwarded-For` a cada tentativa
- **THEN** a contagem continua a mesma e o limite vale normalmente

#### Scenario: Outro visitante
- **WHEN** um IP atinge o limite e outro IP tenta entrar
- **THEN** o segundo entra normalmente
