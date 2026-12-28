# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Endereço antigo leva ao novo`
- TO: `### Requirement: Endereço antigo abre o site`

## MODIFIED Requirements

### Requirement: Endereço antigo abre o site
O endereço `controle-financeiro-theta-sooty.vercel.app` SHALL abrir o site direto, sem levar para `https://octapod.com.br`, para funcionar em redes que bloqueiam domínios novos. O login e as chamadas à API SHALL funcionar nele.

#### Scenario: Página salva nos favoritos
- **WHEN** alguém abre `/perfil` no endereço antigo
- **THEN** a página abre no próprio endereço antigo

#### Scenario: Link de nova senha já enviado
- **WHEN** alguém abre um link de nova senha com o endereço antigo
- **THEN** a tela de nova senha abre no próprio endereço antigo, com o código do link

#### Scenario: Publicação de teste
- **WHEN** alguém abre uma publicação de teste da Vercel, em outro endereço
- **THEN** ela abre sem redirecionar
