# Proposal

## Why

O Cauã pediu, em 02/01/2027, para o site perder a cara de feito por IA e parecer mais natural. Nas telas atuais pesam cinco sinais: o fundo com brilho roxo e azul, os títulos em degradê, os quatro cards iguais de números, quase tudo dentro de card branco arredondado com sombra e o ícone num quadradinho lilás ao lado do título. Ele viu uma prévia da Visão geral sem eles, ao lado da atual, e aprovou o caminho.

## What Changes

- **Fundo**: saem a aurora e as ondas de todas as telas. O azul da marca fica no topo e no rodapé. Login, Conheça e as outras telas sem menu ficam com o azul liso, e os tentáculos continuam.
- **Folha única**: nas telas com o menu, o conteúdo fica direto sobre uma folha, clara ou escura conforme o modo. Espaço e linhas finas separam os assuntos, sem card nem sombra.
- **Títulos**: uma cor só. Saem o ícone no quadradinho e a linha em maiúsculas em cima do título, como "Atividade do mês".
- **Números do mês**: viram uma conta. Receitas, menos despesas, menos investimentos, e o saldo em destaque. No celular, a conta fica na vertical.
- **Faixas azuis**: o resumo da Análise, o título da Fatura do mês e os proventos ocupam a largura da tela.
- **Listas**: Transações com uma linha por item, em vez de um card por item. As seções do Perfil viram uma lista simples.
- **Regras visuais escritas**: um `DESIGN.md` na raiz, citado no `AGENTS.md`, para as próximas telas seguirem o mesmo estilo.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `animacoes`: saem o degradê dos títulos, a aurora e as ondas.
- `layout-telas`: folha única no lugar dos cards.
- `resumo-calendario-abas`: totais como conta.
- `identidade-visual`: títulos numa cor só e barra da receita sem degradê.
- `regras-para-agentes`: `DESIGN.md`.

## Impact

- **Front-End**: `index.css`, `Components/layout.tsx`, `CardSecao`, `CardDaAnalise`, `FaixaTotais`, `CalendarioMes`, `SecoesEmAbas`, `GestaoTransacoes`, `AbaInvestimentos`, `TelaCentral`, `PaginaAberta` e as telas que usam o título em degradê. Saem `FundoAurora`, `FundoOndas`, `reactBits/Aurora` e `reactBits/GradientWaves`.
- **Back-End, banco e privacidade**: nada muda, e não há script para rodar.

## Fora do escopo

- Informações, ordem dos assuntos, textos, fonte, cores da marca e o polvo.
- As outras animações: totais que contam, conteúdo que sobe ao entrar, abas elásticas, metas enchendo e brilho nos cartões.
- Janelas (cadastro, edição, exclusão): continuam como caixas, porque ficam por cima da página. Só o título muda.
- E-mails.
