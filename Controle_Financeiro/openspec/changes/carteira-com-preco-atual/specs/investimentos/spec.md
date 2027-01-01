# investimentos Specification

## MODIFIED Requirements

### Requirement: Aba Investimentos
A aba "Investimentos" SHALL reunir, nesta ordem, os números do topo, o painel com os proventos e a projeção de dividendos, "Sua carteira", "Vendas" e "No que você investe". O painel SHALL ter os botões "Proventos" e "Simulação" e abrir em "Proventos", com a explicação do que são proventos e o título do tamanho dos outros cards. Sem nenhum provento na conta, o painel SHALL mostrar a projeção, sem os botões. A aba MUST funcionar também em conta sem mês fechado.

#### Scenario: Conta com proventos
- **WHEN** a pessoa abre a aba "Investimentos" e tem Receitas na categoria "Rendimentos"
- **THEN** aparecem os proventos, e "Simulação" troca só o painel

#### Scenario: Conta sem proventos
- **WHEN** a conta não tem Receita na categoria "Rendimentos"
- **THEN** o painel mostra a projeção, sem os botões

#### Scenario: Faltou carregar um dado
- **WHEN** uma das consultas falhou
- **THEN** a aba avisa que não foi possível carregar tudo e não mostra totais
