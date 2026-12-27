# endereco-do-site Specification

## Purpose

Definir em que endereço o site abre e para onde levam o `www`, o endereço antigo e os links dos e-mails.

## Requirements

### Requirement: Endereço principal
O site publicado SHALL abrir em `https://octapod.com.br`. O endereço `www.octapod.com.br` SHALL levar para ele.

#### Scenario: Abrir com www
- **WHEN** alguém abre `https://www.octapod.com.br/login`
- **THEN** o navegador vai para `https://octapod.com.br/login`

#### Scenario: Prévia do link
- **WHEN** o link do site é colado em uma conversa
- **THEN** o endereço e a imagem da prévia usam `https://octapod.com.br`

### Requirement: Endereço antigo leva ao novo
O endereço `controle-financeiro-theta-sooty.vercel.app` SHALL levar para a mesma página em `https://octapod.com.br`. O redirecionamento SHALL ser temporário (307), para poder ser desfeito sem ficar guardado nos navegadores.

#### Scenario: Página salva nos favoritos
- **WHEN** alguém abre `/perfil` no endereço antigo
- **THEN** o navegador vai para `https://octapod.com.br/perfil`

#### Scenario: Link de nova senha já enviado
- **WHEN** alguém abre um link de nova senha com o endereço antigo
- **THEN** a tela de nova senha abre no endereço novo, com o código do link

#### Scenario: Publicação de teste
- **WHEN** alguém abre uma publicação de teste da Vercel, em outro endereço
- **THEN** ela abre sem redirecionar

### Requirement: Links dos e-mails no endereço novo
Em produção, os e-mails de nova senha e de confirmação SHALL trazer links para `https://octapod.com.br`.

#### Scenario: Pedido de nova senha
- **WHEN** alguém pede uma nova senha
- **THEN** o link do e-mail começa com `https://octapod.com.br/redefinir-senha`
