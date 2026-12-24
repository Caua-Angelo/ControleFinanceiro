# Spec Delta

## MODIFIED Requirements

### Requirement: Mesmos destinos no menu do computador e do celular
O menu do celular SHALL oferecer os mesmos destinos do menu do computador: Categorias, Perfil e Sair. O logo SHALL levar ao Resumo; Transações e Cartões MUST NOT aparecer no menu, porque são abertos pelas abas do Resumo.

#### Scenario: Cartões no celular
- **WHEN** o usuário abre o menu em uma tela estreita
- **THEN** aparecem "Categorias", "Perfil" e "Sair", e não aparecem "Resumo", "Transações" nem "Cartões"
- **AND** a tela de cartões é aberta pela aba "Cartões" do Resumo, no botão "Gerenciar cartões →"
