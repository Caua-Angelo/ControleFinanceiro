# Abrir com os últimos dados

## Why

Toda vez que o site abre, ou que a pessoa volta de Cartões para o Resumo, a tela fica em "Carregando..." até a API responder. No dia a dia isso leva perto de um segundo. Se a API estiver ligando, leva muito mais. Quase sempre os dados são os mesmos da última visita.

Em 26/12/2026 o Cauã pediu para mostrar os últimos dados enquanto a API responde.

## What Changes

- **Abrir na hora:** o Resumo aparece com os dados da última visita e se atualiza sozinho quando a API responde.
- **Aviso discreto:** enquanto atualiza, a tela diz "Atualizando...". Se a atualização falhar, diz de quando são os dados, por exemplo "Dados de 26/12 às 14:30".
- **O que é guardado:** transações, compras parceladas, cartões, limites, metas e categorias, só no navegador da pessoa.
- **Quando é apagado:** ao sair, quando o login vence, ao redefinir a senha neste navegador e quando outra conta entra.
- **Exportar, definir limites e Recorrentes esperam a API,** para nunca usar dados antigos.
- **Uma consulta a menos ao abrir:** as categorias são buscadas 2 vezes hoje e passam a ser buscadas uma.

A primeira visita em cada aparelho continua como hoje, porque ainda não há nada guardado.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `desempenho`: abertura com os últimos dados e regras do que fica guardado no aparelho.

## Impact

- **Site:** `useLancamentos`, `useLimites`, `CardMetas`, `GastosPorCategoria`, `AnaliseGastos`, a página do Resumo e os pontos de login e saída.
- **API e banco:** nada muda.
- **Privacidade:** os lançamentos ficam legíveis no navegador até a pessoa sair. Quem usa o mesmo navegador com a conta aberta já consegue ver tudo pelo site, então o acesso é o mesmo de hoje.
