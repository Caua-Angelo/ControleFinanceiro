# Ícone da categoria em cada compra da fatura

## Why

No extrato da aba "Cartões", as compras são linhas só de texto, todas parecidas. Não dá para ver de relance o que foi mercado, restaurante ou assinatura.

## What Changes

- Cada compra do extrato ganha, à esquerda, o ícone da categoria dela num círculo.
- São os mesmos desenhos da aba "Análise", numa cor só, que acompanha os modos claro e escuro.
- O nome da categoria aparece ao parar o mouse no ícone e é lido pelo leitor de tela.
- Vale para compras à vista e parcelas, no computador e no celular.

Fora desta mudança: mostrar o nome da categoria escrito na linha e pôr ícones em outras listas.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `fatura-cartao`: cada compra do extrato mostra o ícone da categoria.
- `categorias`: a mesma categoria tem o mesmo ícone em todas as telas.

## Impact

Só o site: `src/Utils/fatura.ts`, `src/Components/CardFatura.tsx` e `src/Pages/index.tsx`. A API já envia a categoria das compras e das parcelas. Sem script no banco.
