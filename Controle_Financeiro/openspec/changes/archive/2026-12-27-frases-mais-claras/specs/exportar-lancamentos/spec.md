## MODIFIED Requirements

### Requirement: Escolher o que exportar
A aba "Visão geral" SHALL ter o botão "Baixar Excel ou PDF", que abre uma janela para escolher mês ou ano e Excel ou PDF. A janela SHALL começar no mês que está na tela. Só períodos com lançamento SHALL aparecer nas opções.

#### Scenario: Mês da tela
- **WHEN** a pessoa está vendo novembro de 2026 e toca em "Baixar Excel ou PDF"
- **THEN** a janela abre com novembro de 2026 escolhido

#### Scenario: Conta sem lançamentos
- **WHEN** a conta não tem nenhum lançamento
- **THEN** a janela explica que ainda não há o que exportar e não oferece baixar

### Requirement: Arquivo Excel
O arquivo Excel SHALL ter as abas "Resumo" e "Transações". Datas e valores MUST ser gravados como data e número, e textos MUST NOT ser interpretados como fórmula.

#### Scenario: Somar na planilha
- **WHEN** a pessoa soma a coluna Valor no Excel
- **THEN** a planilha calcula o total, sem precisar converter texto em número

#### Scenario: Descrição que parece fórmula
- **WHEN** uma transação se chama "=1+1"
- **THEN** a planilha mostra "=1+1" como texto
