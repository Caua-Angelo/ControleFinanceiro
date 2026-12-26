# Design

## Decisions

1. **Guardar no `localStorage`, em três partes: lançamentos, limites com categorias, e metas.** Cada parte é gravada quando a resposta dela chega, sem reescrever as outras. A leitura é imediata, então a primeira tela já sai com os números. O limite do navegador é de uns 5 MB. O máximo de 10.000 transações por conta ocupa perto de 2,7 MB. Se não couber, o site segue sem guardar.
2. **Identificar a conta.** A cópia leva o número da conta, lido do login. Se for de outra conta, é apagada sem aparecer.
3. **Levar um número de formato.** Se uma versão nova do site mudar os campos, o número muda e a cópia antiga é descartada. Uma cópia estragada também.
4. **Gravar só respostas completas.** Se uma das consultas falhar, a cópia anterior continua.
5. **Separar "tem dados" de "a API respondeu".** Os cards aparecem com a cópia. Exportar, definir limites e a lista de recorrentes continuam esperando a primeira resposta, como hoje. É listar as transações que lança as recorrentes vencidas. Salvar os limites troca a lista inteira, então partir de uma cópia antiga apagaria mudanças feitas em outro aparelho.
6. **Apagar em um lugar só.** Sair, login vencido, resposta 401, nova senha e novo login passam pela mesma função que limpa a sessão. Hoje cada um apaga o login por conta própria.
7. **Não piscar.** Se a resposta for igual à cópia, os números não mudam e as animações não repetem.
8. **Aviso para leitor de tela.** "Atualizando..." usa uma região `status`, sem mover o conteúdo da página.
9. **Categorias vindas da página.** `GastosPorCategoria` e `AnaliseGastos` recebem a lista que o `useLimites` já buscou.

## Alternatives

- **Guardar só na memória:** resolveria a volta de Cartões para o Resumo, mas não a abertura do site.
- **Criptografar a cópia:** a chave teria de ficar no mesmo navegador, então não protegeria de verdade.
- **Service worker:** guardaria as respostas sem mudar as telas, mas é mais difícil garantir que tudo seja apagado ao sair.

## Risks / Trade-offs

- **A pessoa decidir com um número antigo** → aviso de atualização, e a data dos dados quando a API falha.
- **Excluir algo que já foi excluído em outro aparelho** → a API recusa, o aviso aparece e a lista se atualiza.
- **Dados no navegador de um computador compartilhado** → apagados ao sair.

## Fora do escopo

Usar o site sem internet para cadastrar, e guardar dados das telas Perfil, Cartões e Imposto de renda.
