# Design

## Decisions

1. **A escolha fica no navegador, junto do número da conta.** Outra conta no mesmo navegador ainda vê o guia. Em outro aparelho, ele aparece até ser dispensado lá. Alternativa descartada: guardar na conta, que pede coluna nova no banco e mudança na API para um card que some no primeiro lançamento.
2. **Sair da conta não apaga a escolha**, como o modo escuro. Senão o guia voltaria a cada login.
3. **Sem limite de dias.** Quem cria a conta e só volta depois é quem mais precisa do guia.
4. **Sem confirmação ao dispensar**, porque os quatro passos continuam nos lugares de sempre do site.

## Risks

- [Navegador sem armazenamento] → o card some só até a página ser aberta de novo.
