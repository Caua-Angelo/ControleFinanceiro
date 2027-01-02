## ADDED Requirements

### Requirement: Filtro de tipo começa em Todos
Abrir ou atualizar o site SHALL mostrar o filtro de tipo em "Todos", mesmo que a pessoa tenha escolhido outro antes. Trocar de aba do Resumo MUST manter o tipo escolhido. O site MUST NOT guardar essa escolha no navegador e SHALL apagar a que já estiver guardada.

#### Scenario: Voltar no outro dia
- **GIVEN** a pessoa escolheu "Receitas" e fechou o site
- **WHEN** ela abre o site de novo
- **THEN** o filtro está em "Todos", e Despesas mostra o total do mês

#### Scenario: Trocar de aba
- **WHEN** a pessoa escolhe "Despesas" na Visão geral e abre Transações
- **THEN** a lista mostra só as despesas

### Requirement: Mês mantido ao passar por outra tela
Ao sair do Resumo para outra tela do site e voltar por uma aba, o Período e o "Mês da fatura" escolhidos SHALL continuar. Essa memória MUST durar só enquanto a página está aberta. O logo SHALL continuar abrindo o mês de abertura.

#### Scenario: Voltar do Perfil
- **GIVEN** a pessoa escolheu novembro de 2026 no Período
- **WHEN** ela abre o Perfil e depois clica na aba Transações
- **THEN** Transações mostra novembro de 2026

#### Scenario: Voltar pelo logo
- **GIVEN** a pessoa escolheu novembro de 2026 no Período
- **WHEN** ela abre o Perfil e clica no logo
- **THEN** a Visão geral mostra o mês corrente
