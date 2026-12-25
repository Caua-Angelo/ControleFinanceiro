## ADDED Requirements

### Requirement: Texto da barra livre do marcador do limite
Quando o marcador do limite corta uma parte da barra da receita, o texto dessa parte SHALL ficar no lado maior, sem ser coberto pelo marcador. Se não couber em nenhum lado, o texto MUST NOT aparecer. A proporção das partes MUST NOT mudar.

#### Scenario: Marcador no começo da parte
- **WHEN** 62% da receita foi gasta, 21% foi investida e o limite é 70%
- **THEN** o "21%" aparece à direita do marcador, inteiro

#### Scenario: Marcador fora da parte
- **WHEN** o marcador não corta a parte
- **THEN** o texto dela fica no lugar de sempre

### Requirement: Contagem de lançamentos na aba Transações
O topo da lista de transações SHALL dizer quantas transações e quantas compras parceladas a lista tem, com os mesmos números do rodapé de cada uma. Um grupo vazio MUST NOT ser citado.

#### Scenario: Transações e parceladas
- **WHEN** a lista tem 15 transações e 3 compras parceladas
- **THEN** o topo mostra "15 transações e 3 parceladas"

#### Scenario: Só um item
- **WHEN** a busca acha uma transação e nenhuma parcelada
- **THEN** o topo mostra "1 transação"

#### Scenario: Lista vazia
- **WHEN** nada é encontrado
- **THEN** o topo mostra "Nenhum lançamento"

### Requirement: Card de totais sem pulo ao carregar
Enquanto os dados carregam, o card de totais SHALL guardar o lugar da barra da receita, dos botões e do histórico. Os botões que dependem dos dados SHALL aparecer desligados até poderem ser usados.

#### Scenario: Abrir a Visão geral no celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px e os dados ainda não chegaram
- **THEN** o card mostra os três botões e blocos claros no lugar da barra e do histórico
- **AND** quando os dados chegam, os totais ficam praticamente no mesmo lugar
