# Proposal

## Why

Os lançamentos só podem ser vistos dentro do app. Quem quer guardar uma cópia, fazer contas na planilha ou mostrar o mês para alguém precisa copiar tudo à mão.

## What Changes

- A Visão geral ganha o botão "Exportar". Ele abre uma janela para escolher o **mês ou o ano** e o formato, **Excel ou PDF**.
- **Excel:** uma aba "Resumo" e uma aba "Lançamentos", com datas e valores que a planilha consegue somar e filtrar.
- **PDF:** o mesmo resumo e a mesma lista, prontos para ler, imprimir ou enviar.
- Os totais do arquivo são iguais aos da tela para o mesmo período.
- O arquivo é montado no próprio navegador. Nada é enviado para outro serviço.

## Capabilities

### New Capabilities

- `exportar-lancamentos`: baixar os lançamentos de um mês ou de um ano em Excel ou PDF.

### Modified Capabilities

Nenhuma.

## Impact

- **Front-End**: `ModalExportar`, montagem dos dados do relatório, geração dos arquivos e `Pages/index.tsx`.
- **Pacotes novos**: `write-excel-file` (Excel), `jspdf` e `jspdf-autotable` (PDF). Os três são gratuitos, com licença MIT.
- **API e banco**: sem mudança e sem script.
- **Testes**: Vitest em cada tarefa.
