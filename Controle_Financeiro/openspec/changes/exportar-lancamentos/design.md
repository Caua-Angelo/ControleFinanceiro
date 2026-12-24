# Design

## Context

- O Resumo já carrega todas as transações, compras parceladas e cartões da conta.
- Os totais da tela têm regras próprias: compra no cartão conta no mês da fatura, e cada parcela conta no mês em que vence.
- A política de conteúdo do site só aceita scripts do próprio domínio.

## Goals / Non-Goals

**Goals:**
- Baixar um arquivo com os mesmos números que a pessoa vê no app.

**Non-Goals:**
- Exportar gráficos, metas ou orçamento.
- Escolher datas livres, filtrar por categoria ou enviar por e-mail.
- Importar o arquivo de volta.

## Decisions

1. **Gerar no navegador.** Os dados já estão carregados. Gerar na API gastaria a memória do plano gratuito do Render e exigiria repetir lá as regras dos totais.
2. **Reusar as regras de mês do Resumo**, para o arquivo e a tela não discordarem.
3. **`write-excel-file` para o Excel.** Alternativas descartadas: `exceljs`, que é bem maior e não tem versão nova desde 2024, e CSV, que abre com acentos e valores errados em algumas versões do Excel. É usada a versão do pacote sem Web Workers, que a política de conteúdo bloqueia. O `fflate` entra só nos testes, para abrir o arquivo gerado.
4. **`jspdf` com `jspdf-autotable` para o PDF.** Alternativa descartada: a impressão do navegador, que muda de um aparelho para outro e é ruim no celular.
5. **Carregar os pacotes só ao tocar em "Baixar"**, para o site não ficar mais lento para abrir.
6. **O filtro de tipo da tela não vale para o arquivo.** Um arquivo parcial, sem aviso, passaria por completo.
7. **O arquivo sempre mostra os valores**, mesmo com o olhinho fechado, e a janela avisa isso.

## Risks / Trade-offs

- [Um pacote pode tentar algo que a política de conteúdo bloqueia] → conferir os dois formatos no build de produção, com a política ligada.
- [Um ano com muitos lançamentos demora mais] → o botão mostra "Gerando..." e não aceita um segundo toque.
