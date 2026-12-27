## ADDED Requirements

### Requirement: Categorias da fatura
A aba "Cartões" SHALL mostrar, embaixo de "Seus cartões", a lista "Onde foi parar" com as categorias da fatura do cartão escolhido, da maior para a menor. Cada categoria SHALL ter o ícone, o nome, o número de compras, a parte da fatura em % e o valor. Com mais de cinco categorias, as outras SHALL aparecer no botão "Ver mais". Os valores e as porcentagens seguem o olhinho. Sem compras na fatura ou sem as categorias carregadas, a lista MUST NOT aparecer.

#### Scenario: Fatura com duas categorias
- **WHEN** a fatura tem R$ 280,00 e R$ 100,00 em "Mercado" e R$ 120,00 em "Casa e eletrônicos"
- **THEN** a lista mostra primeiro "Mercado", com 2 compras, 76% e R$ 380,00, e depois "Casa e eletrônicos", com 1 compra, 24% e R$ 120,00

#### Scenario: Valores escondidos
- **WHEN** os valores estão escondidos pelo olhinho
- **THEN** a lista mostra os nomes e o número de compras, sem os valores e sem as porcentagens

### Requirement: Acender as compras de uma categoria
Escolher uma categoria em "Onde foi parar" SHALL destacar as compras dela no extrato e deixar as outras em letra mais clara, ainda legíveis. O total da fatura MUST NOT mudar. Escolher a mesma categoria de novo SHALL tirar o destaque, e trocar de cartão ou de mês também. Nenhuma categoria SHALL começar escolhida nem ser trocada sozinha. Se a primeira compra destacada estiver fora da vista, a tela SHALL rolar até ela, sem animação para quem pediu menos movimento.

#### Scenario: Escolher Mercado
- **WHEN** a pessoa toca em "Mercado"
- **THEN** as compras de mercado ficam destacadas no extrato, as outras ficam em letra mais clara e o total continua o mesmo

#### Scenario: Tirar o destaque
- **WHEN** "Mercado" está escolhida e a pessoa toca nela de novo
- **THEN** o extrato volta ao normal

#### Scenario: Trocar de mês
- **WHEN** "Mercado" está escolhida e a pessoa muda o mês da fatura
- **THEN** a fatura do outro mês aparece sem destaque

#### Scenario: Celular
- **WHEN** a pessoa toca em "Mercado" no celular
- **THEN** a tela rola até a primeira compra de mercado
- **AND** em cima das compras aparece "Mercado", com o valor da categoria e o botão "Limpar", que tira o destaque e continua à vista enquanto a lista rola
