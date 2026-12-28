# Desfazer a exclusão e mexer em várias transações

## Why

São os itens 7 e 8 dos 11 pontos que o Cauã mandou corrigir em 28/12/2026. Hoje a transação excluída some de vez, e só dá para excluir ou trocar a categoria de uma por vez, o que pesa depois de importar um extrato.

## What Changes

- **Desfazer:** depois de excluir, aparece "Transação excluída" com o botão "Desfazer" por 6 segundos. O segurar para excluir continua.
- **Selecionar:** um botão na lista de transações mostra as caixinhas. Dá para marcar uma a uma ou todas as do filtro atual, inclusive as de outras páginas.
- **Com várias marcadas:** "Excluir", com confirmação que diz quantas são e quanto somam, e também com "Desfazer"; ou "Trocar categoria", quando todas são do mesmo tipo.

Fora: compras parceladas e repetições, que continuam uma a uma e com a janela de confirmação.

## Capabilities

### Modified Capabilities

- `lancamentos`: desfazer, selecionar, excluir e trocar a categoria de várias.
- `avisos`: aviso com botão.

## Impact

- **API:** duas rotas novas, para excluir e para trocar a categoria de até 500 transações por pedido. Ou todas mudam, ou nenhuma.
- **Site:** aba Transações e avisos.
- **Banco e pacotes:** nada muda, sem script no Supabase.
