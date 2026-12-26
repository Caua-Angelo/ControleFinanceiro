# Proposal

## Why

O Cauã pediu uma API que responda melhor e um site que abra mais rápido, sem mudar o que já funciona. A maior espera vem da API: no plano grátis, o Render desliga o serviço depois de 15 minutos sem uso e leva cerca de um minuto para ligá-lo.

## Medidas de 26/12/2026

| O que foi medido | Hoje | Com a mudança | Onde |
|---|---|---|---|
| API ligar e entregar os dados da Visão geral | 25 s | 15 s | Simulação com 0,1 de processador, 512 MB e 600 transações |
| Uma consulta à API já ligada | cerca de 340 ms | cerca de 180 ms | PC do Cauã, em produção |
| Login na tela, primeira visita | 1,06 s | 0,85 s | Cópia local, 200 ms por resposta |
| Login na tela, visitas seguintes | 1,05 s | 0,60 s | Cópia local, 200 ms por resposta |

## What Changes

- **API acordada**: endereço público `/api/saude`, que não consulta o banco. O Supabase o chama a cada 10 minutos.
- **API que liga mais rápido**: a imagem do Render passa a levar o código já compilado (ReadyToRun).
- **Uma viagem a menos por consulta**: o navegador guarda por até 2 horas a permissão para chamar a API.
- **Site que abre mais rápido**:
  - o script do tema vai dentro da página, liberado na política de conteúdo só pelo seu hash;
  - os arquivos com hash no nome ficam guardados no navegador, sem nova conferência;
  - a fonte começa a ser baixada junto com a página.

As telas e as regras do sistema não mudam.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `desempenho`: API acordada, permissão guardada, tema dentro da página e arquivos guardados no navegador.
- `protecoes-navegador`: a política de conteúdo passa a aceitar também o script do tema, pelo hash.

## Impact

- **Back-End**: `Program.cs`, novo `SaudeController` e `Dockerfile`. A pasta publicada cresce de 12 MB para 28 MB.
- **Front-End**: `vercel.json`, `vite.config.ts` e `ferramentas/`.
- **Supabase**: um script com as extensões `pg_cron` e `pg_net` e dois agendamentos. Nenhuma tabela do Octapod muda.
- **Ação do Cauã**: conferir que a API é o único serviço grátis da conta no Render e, depois da publicação, rodar o script.

## Fora do escopo

- Aproveitar na aba Transações os dados já buscados e diminuir as imagens dos cartões: ficam para a próxima change.
- Trocar o plano do Render.
