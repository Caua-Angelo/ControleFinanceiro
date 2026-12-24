## MODIFIED Requirements

### Requirement: Mesmos destinos no menu do computador e do celular
O menu do celular SHALL oferecer os mesmos destinos do menu do computador: Perfil e Sair, e também Versão para a conta do dono. O logo SHALL levar ao Resumo; Transações e Cartões MUST NOT aparecer no menu, porque são abertos pelas abas do Resumo, nem Categorias, porque a tela não existe mais.

#### Scenario: Cartões no celular
- **WHEN** um usuário que não é o dono abre o menu em uma tela estreita
- **THEN** aparecem "Perfil" e "Sair", e não aparecem "Versão", "Resumo", "Transações", "Cartões" nem "Categorias"
- **AND** a tela de cartões é aberta pela aba "Cartões" do Resumo, no botão "Gerenciar cartões →"
