# Proposal

## Why

O Cauã registrou `octapod.com.br` em 26/12/2026. O site ainda abre em `controle-financeiro-theta-sooty.vercel.app`, um endereço longo e com o nome antigo do projeto. Hoje a API recusa chamadas vindas de qualquer outro endereço.

## What Changes

- **Endereço principal**: o site passa a abrir em `https://octapod.com.br`. `www.octapod.com.br` leva para ele.
- **Endereço antigo**: continua funcionando durante a troca. No fim, passa a levar para a mesma página no endereço novo, inclusive nos links de e-mail já enviados.
- **API**: aceita chamadas do endereço novo e do antigo.
- **E-mails**: os links de nova senha e de confirmação passam a usar o endereço novo.
- **Prévia do link em conversas e README**: passam a mostrar o endereço novo.

## Ordem

1. Primeiro PR: a API aceita os dois endereços, e a prévia do link e o README mudam. É mesclado quando o endereço novo já abrir.
2. O Cauã troca `Frontend__BaseUrl` no Render. O login e os e-mails são conferidos no endereço novo.
3. Segundo PR: o endereço antigo passa a redirecionar, e esta proposta é arquivada.

O redirecionamento fica por último para que o site nunca saia do ar se o DNS demorar.

## O que muda para quem usa

- É preciso entrar de novo uma vez, porque o navegador guarda o login por endereço. Pelo mesmo motivo, as escolhas salvas só no aparelho, como esconder valores, voltam ao padrão.
- Quem instalou o Octapod no celular precisa instalar de novo pelo endereço novo.

## Capabilities

### New Capabilities

- `endereco-do-site`: endereço principal, `www`, endereço antigo e links dos e-mails.

### Modified Capabilities

- `protecoes-navegador`: a API aceita o endereço novo e o antigo.

## Impact

- **Back-End**: `ProtecoesHttp.cs` e `appsettings.Example.json`.
- **Front-End**: `index.html` e `vercel.json`.
- **Sem mudança**: a política de conteúdo (CSP) já libera o próprio site em qualquer endereço, o aplicativo instalável usa caminhos relativos e o Lighthouse mede uma cópia local.
- **Banco**: sem mudança.
- **Ação do Cauã**: domínio na Vercel, DNS no Registro.br e a variável `Frontend__BaseUrl` no Render.

## Fora do escopo

- `api.octapod.com.br`: ninguém vê o endereço da API, e trocá-lo exigiria mexer no Render, na Vercel e na rotina que mantém a API acordada. Pode vir depois.
- Enviar os e-mails por um remetente `@octapod.com.br`.
