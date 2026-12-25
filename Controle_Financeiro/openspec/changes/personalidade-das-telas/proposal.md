# Proposal

## Why

A skill Jury aponta que o polvo do Octapod só aparece no logo, que as telas fora da Visão geral têm pouca identidade e que Perfil e Imposto de renda deixam muito espaço vazio.

É a última de três etapas para a nota chegar perto de 7,5. O Cauã escolheu, por imagens, os tentáculos no lugar do mascote.

## What Changes

- O login ganha uma frase sobre o Octapod, e tentáculos sobem do pé da tela. Os textos deixam de ser genéricos.
- A página não encontrada usa os mesmos tentáculos.
- O extrato da aba Cartões vira um cupom de papel, com o total no pé.
- No Imposto de renda, gastos com o mesmo nome ficam juntos numa linha, que abre para ver um por um.
- O Perfil mostra as iniciais, o nome e o e-mail ao lado dos formulários.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `identidade-visual`: tentáculos e textos do login e da página não encontrada.
- `fatura-cartao`: extrato em forma de cupom.
- `resumo-imposto-renda`: gastos iguais juntos.
- `perfil`: identificação da conta na tela.

## Impact

- **Front-End**: `LoginPage`, `NaoEncontradaPage`, `TelaCentral`, `CardFatura`, `ImpostoDeRenda`, `Perfil`, `index.css` e um desenho novo em `src/assets`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
