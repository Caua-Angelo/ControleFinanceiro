# Proposal

## Why

O filtro de internet do trabalho do Cauã bloqueia `octapod.com.br` na categoria "Newly Registered Domain", porque o domínio foi registrado em 26/12/2026. O endereço antigo, `controle-financeiro-theta-sooty.vercel.app`, também não serve hoje, porque leva para o novo e cai no mesmo bloqueio.

## What Changes

- **Endereço antigo**: volta a abrir o site direto, sem levar para `octapod.com.br`.
- **Endereço principal**: continua sendo `https://octapod.com.br`, inclusive nos e-mails, na prévia do link e no README.

## O que muda para quem usa

- O navegador guarda o login por endereço. Quem usar os dois precisa entrar uma vez em cada um.
- Os links dos e-mails continuam no endereço novo. Onde ele estiver bloqueado, o link de nova senha não abre.

## Capabilities

### Modified Capabilities

- `endereco-do-site`: o endereço antigo abre o site em vez de redirecionar.

## Impact

- **Front-End**: `vercel.json`, sem a regra de redirecionamento.
- **Sem mudança**: a API já aceita chamadas dos dois endereços, e a política de conteúdo (CSP) libera o próprio site em qualquer endereço.
- **Banco**: sem mudança.

O redirecionamento era temporário (307), então nenhum navegador o guardou. Ele pode voltar quando o domínio novo deixar de ser bloqueado.
