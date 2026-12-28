# Janelas e formulários como nos outros sites

## Why

São os itens 1 a 6 dos 11 pontos fora do padrão que o Cauã mandou corrigir em 28/12/2026.

## What Changes

- **Depois de entrar ou criar a conta,** o site abre a Visão geral, onde fica o guia "Primeiros passos". Quem já entrou e abre `/login` ou `/register` vai direto para ela.
- **Todas as janelas** fecham com Esc, com o X e com um clique fora. O Tab não sai da janela e a página de trás não rola.
- **Antes de perder algo digitado,** o site pergunta "Descartar o que você digitou?". A "Nova transação" não pergunta, porque já guarda o que foi digitado.
- **Erro de preenchimento** aparece embaixo do campo, que fica vermelho, e o cursor vai para o primeiro campo com erro.
- **Campos em reais** se formatam enquanto a pessoa digita, como nos apps de banco. **Isso muda o jeito de digitar:** os dois últimos números são sempre os centavos. Para R$ 1.200,00, digita-se 120000. Hoje bastava 1200.
- **"← Voltar"** no topo de "Gerenciar cartões" e "Imposto de renda".
- **"Salvar e adicionar outra"** no cadastro e **"Duplicar"** em cada transação da lista.

Fora: duplicar compra parcelada ou recorrente.

## Capabilities

### New Capabilities

- `formularios`: janelas, erros nos campos e valor em reais.

### Modified Capabilities

- `conta-usuario`: tela que abre depois de entrar.
- `lancamentos`: valor digitado, adicionar outra e duplicar.
- `resumo-calendario-abas`: fechar as janelas de cadastro e de edição.
- `layout-telas`: botão de voltar.

## Impact

- **Site:** login, cadastro, as janelas e os campos em reais. A importação de extrato continua lendo os valores do arquivo como hoje.
- **API, banco e pacotes:** nada muda.
