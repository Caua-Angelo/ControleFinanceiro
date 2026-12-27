# Perfil em seções

## Why

O Perfil é onde ficam as configurações da conta. Hoje são cinco cards empilhados, e é preciso rolar a página para chegar à senha ou à exclusão. O Cauã pediu ali o Features 4 do React Bits: uma lista de cards à esquerda e o conteúdo do card escolhido à direita.

## What Changes

- No computador, a lista à esquerda tem Dados pessoais, Cartões, E-mail, Senha e Excluir a conta, cada um com ícone e uma frase. À direita aparece só a seção escolhida.
- No celular, a lista vira uma fila de cinco ícones, com a seção logo embaixo.
- A seção escolhida fica no endereço (`/perfil?secao=senha`): recarregar mantém, e o Voltar do navegador abre a anterior.
- A troca automática do bloco original fica de fora, porque mudaria a tela no meio de um formulário.

Os formulários e as regras de cada um continuam iguais. Só o site muda: sem API, sem script no Supabase e sem pacote novo. O código é próprio, pois o do bloco é pago.

## Capabilities

### Modified Capabilities

- `perfil`: a tela passa a mostrar uma seção por vez.

## Impact

- `Pages/Perfil.tsx`, o novo `Components/SecoesEmAbas.tsx` e os testes deles.
