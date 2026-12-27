# Menos consultas e aviso "Atualizando..." visível

## Why

Hoje o site busca tudo de novo a cada troca de tela, mesmo que os dados tenham chegado há poucos segundos. Abrir o Resumo e passar por Gerenciar cartões, Perfil, Imposto de renda e pelas abas faz 37 consultas à API. Quase todas trazem a mesma resposta.

O aviso "Atualizando..." também ficou pequeno demais. Em 26/12/2026 o Cauã viu e disse que é difícil a pessoa notar.

## What Changes

- **Reaproveitar o que acabou de chegar:** uma resposta com menos de 1 minuto é usada de novo, sem outra consulta. O mesmo passeio cai de 37 para 8 consultas.
- **Mudou, busca de novo:** criar, editar, excluir ou pagar qualquer coisa descarta tudo o que estava guardado.
- **Telas que abrem na hora:** Imposto de renda, Gerenciar cartões e a janela de Nova transação deixam de esperar a API quando os dados são recentes.
- **Aviso maior:** "Atualizando..." vira uma etiqueta escura no centro, em cima do quadro das abas, com um ícone girando. O ícone fica parado para quem prefere menos movimento.
- **Tempo para ler:** o aviso fica na tela por pelo menos 1 segundo.

**O que muda para a pessoa:** um lançamento feito em outro aparelho pode levar até 1 minuto para aparecer ao trocar de tela. Atualizar a página (F5) continua buscando tudo na hora.

## Juntar as consultas da abertura: medido e deixado de fora

A ideia era trocar as consultas da abertura por uma só. Foi medida com um protótipo, na API local, com 411 transações e 10 ms de ida e volta até o banco:

| Processador | Como é hoje | Tudo em uma consulta |
|---|---|---|
| Limitado a 0,1, como no Render grátis | 0,40 s | 0,30 s |
| Livre | 0,06 s | 0,13 s |

O ganho é de no máximo 0,1 s, e com o processador livre fica mais lento, porque a consulta única lê uma tabela por vez. Além disso, o Resumo já abre com os últimos dados, sem esperar por isso. Uma falha em uma parte também derrubaria todas.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `desempenho`: reaproveitamento das respostas recentes, busca ao abrir a aba Transações e o aviso de atualização.

## Impact

- **Site:** `ApiService` e os serviços de leitura, `sessao`, `AvisoDeAtualizacao`, `useLancamentos` e `ModalImportar`.
- **API e banco:** nada muda.
- **Privacidade:** as respostas ficam só na memória da página e somem ao sair ou fechar.
