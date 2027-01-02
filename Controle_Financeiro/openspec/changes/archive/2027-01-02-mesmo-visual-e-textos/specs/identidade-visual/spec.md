# identidade-visual

## ADDED Requirements

### Requirement: Opção escolhida em roxo
A opção escolhida SHALL usar o roxo da marca: fundo roxo nas opções curtas, e contorno roxo com fundo roxo claro nas opções em caixa. Verde, vermelho e azul MUST NOT marcar uma escolha, porque significam receita, despesa e investimento. As abas, a faixa do mês e as seções do Perfil são navegação e ficam fora desta regra.

#### Scenario: Cartão escolhido
- **WHEN** a pessoa escolhe um cartão na aba Cartões
- **THEN** ele fica com contorno roxo e fundo roxo claro, sem verde

### Requirement: Botão principal de um tamanho só
O botão principal de toda tela e janela SHALL ter 40px de altura, com a mesma letra e os mesmos cantos. Ele SHALL ocupar a largura toda só no login, no cadastro e nas telas de senha e de confirmar o e-mail. O "+" do menu de baixo é a exceção.

#### Scenario: Comparar telas
- **WHEN** a pessoa vê "+ Nova transação", "+ Novo cartão" e "Enviar mensagem"
- **THEN** os três têm a mesma altura, a mesma letra e os mesmos cantos

### Requirement: Campos iguais
Os campos de texto, valor, data e escolha SHALL ter a mesma altura, os mesmos cantos e a mesma letra em todas as telas. No celular, a letra MUST ter pelo menos 16px, para o iPhone não aproximar a tela.

#### Scenario: Perfil e transação
- **WHEN** a pessoa compara o campo do nome no Perfil com o da descrição de uma transação
- **THEN** os dois têm a mesma altura, os mesmos cantos e a mesma letra
