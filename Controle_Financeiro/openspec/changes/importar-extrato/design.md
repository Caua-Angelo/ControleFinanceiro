# Design

## Context

- A API aceita uma transação por vez e no máximo 60 gravações por minuto por conta. Um extrato pode ter centenas de linhas.
- Toda transação precisa de categoria, e a finalidade da categoria precisa combinar com o tipo.
- A descrição só aceita letras, números, espaços e `. , ( ) + -`. Extratos costumam ter `*`, `/` e `:`.
- Compra no cartão conta no mês da fatura. Compra parcelada tem cadastro próprio, que já cria todas as parcelas.
- OFX é um formato padrão. CSV não é: cada banco usa suas colunas.

## Goals / Non-Goals

**Goals:**
- Lançar um mês inteiro em poucos toques, sem duplicar o que já está no app.

**Non-Goals:**
- Ler PDF ou foto da fatura.
- Conectar ao banco ou importar sozinho.
- Criar compras parceladas a partir do arquivo.
- Escolher à mão qual coluna do CSV é qual.
- Desfazer uma importação inteira de uma vez.

## Decisions

1. **Ler o arquivo no navegador.** O extrato tem dados que o app não usa, como número da conta e saldo, e eles não precisam sair do aparelho.
2. **Leitores próprios, sem pacote.** Do OFX são usados poucos campos, e o CSV é simples. Os dois aceitam UTF-8 e Windows-1252, que ainda é comum nos bancos.
3. **CSV reconhecido pelo nome das colunas** (data, descrição e valor, com as variações conhecidas, em português e inglês). O cabeçalho pode vir depois de algumas linhas de texto. Se não reconhecer, a tela pede o OFX em vez de adivinhar.
4. **Uma rota que grava tudo ou nada**, com até 500 linhas. Alternativa descartada: chamar a rota atual em sequência, que esbarra no limite por minuto e pode parar no meio.
5. **Identificador por linha para não importar duas vezes.** É um resumo SHA-256 da conta, do código que o banco deu à linha, da data e do valor. Sem código do banco, entram a descrição e a ordem entre linhas iguais do mesmo dia. O número da conta não é gravado. Um índice único por usuário garante a regra mesmo com dois toques ao mesmo tempo.
6. **Lançamento feito à mão é só um aviso.** Mesmo tipo e mesmo valor contam como parecido quando a data está a até 3 dias ou, no cartão, quando caem na mesma fatura. A comparação pela fatura é necessária porque há compras lançadas à mão com uma data aproximada. Duas compras iguais podem ser reais, então a pessoa pode marcar a linha.
7. **Categoria sugerida pelo histórico da própria pessoa.** Regras prontas por nome de loja errariam muito e dariam manutenção.
8. **Pagamento de fatura vem desmarcado.** As compras do cartão já contam como despesa, então o pagamento contaria o gasto duas vezes.

9. **No cartão, o sinal da compra vem da maioria das linhas.** Uns bancos escrevem a compra como positiva e outros como negativa.
10. **A conferência mostra os valores mesmo com o olhinho fechado**, como os outros formulários. Sem eles não dá para conferir.

## Risks / Trade-offs

- [O banco usa um CSV com nomes diferentes] → mensagem clara pedindo o OFX. Novos nomes entram com um arquivo de exemplo, sem dados pessoais.
- [O mesmo período importado em OFX e depois em CSV tem identificadores diferentes] → o aviso de lançamento parecido cobre o caso.
- [Só há arquivos de exemplo montados à mão nos testes] → a pessoa confere cada linha antes de gravar, e o Cauã testa com um arquivo real antes de a change ser arquivada.

## Migration Plan

1. Rodar o script no Supabase: coluna `IdentificadorImportacao` (texto, opcional) e índice único por usuário. A versão atual do app ignora a coluna.
2. Mesclar o PR.
3. Para voltar atrás, publicar a versão anterior. A coluna pode ficar.
