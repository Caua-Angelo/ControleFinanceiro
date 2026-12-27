## ADDED Requirements

### Requirement: Uma seção por vez
A tela "Perfil" SHALL listar as seções Dados pessoais, Cartões, E-mail, Senha e Excluir a conta, e SHALL mostrar só o conteúdo da escolhida: ao lado da lista no computador e embaixo dela no celular. Sem escolha, SHALL abrir em Dados pessoais. A seção MUST NOT mudar sozinha.

#### Scenario: Escolher uma seção
- **WHEN** a pessoa clica em "Senha"
- **THEN** o formulário da senha aparece, os outros somem e "Senha" fica destacada na lista

#### Scenario: Recarregar e voltar
- **WHEN** a pessoa abre "Senha", depois "E-mail", recarrega a página e usa o Voltar do navegador
- **THEN** a página recarrega em "E-mail" e o Voltar abre "Senha"

#### Scenario: Seção desconhecida no endereço
- **WHEN** o endereço traz uma seção que não existe
- **THEN** a tela abre em Dados pessoais

#### Scenario: Trocar no meio do preenchimento
- **WHEN** a pessoa digita um nome novo sem salvar, abre outra seção e volta
- **THEN** o que ela digitou continua no campo

#### Scenario: Teclado
- **WHEN** o foco está na lista e a pessoa usa as setas, Home ou End
- **THEN** a seção e o foco vão para o item correspondente
