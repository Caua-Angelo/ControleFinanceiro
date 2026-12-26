# Design

## Context

- O Render dá 750 horas grátis por mês para a conta toda. Um mês de 31 dias usa 744.
- O site e a API estão em endereços diferentes, e as consultas levam o token no cabeçalho. Por isso o navegador pede permissão (preflight) antes de cada uma.
- A política de conteúdo é uma meta no `index.html`. Nas medidas, os outros arquivos só começaram a baixar depois que o `tema.js` terminou.
- Os arquivos de `/assets` têm hash no nome, mas a Vercel manda conferi-los a cada visita (`max-age=0`).

## Goals / Non-Goals

**Goals:**
- Tirar esperas sem mudar telas, regras nem respostas da API.

**Non-Goals:**
- Mudar consultas e índices do banco: cada consulta custa cerca de 10 ms.

## Decisions

1. **Supabase como despertador, e não o GitHub Actions ou um site de monitoramento.** Já é usado pelo projeto e não pede conta nova. Os horários do GitHub Actions podem atrasar mais que os 15 minutos do Render.
2. **`/api/saude` responde 204, sem login e sem banco.** Não mostra versão nem dados. O intervalo de 10 minutos deixa margem para uma chamada falhar pouco antes do limite.
3. **Espera de 60 segundos na chamada.** O padrão do `pg_net` é 2 segundos, pouco para a API que está ligando.
4. **Histórico do agendador limpo uma vez por semana.** O `pg_cron` guarda cada execução, e são 144 por dia. O `pg_net` já apaga as respostas depois de 6 horas.
5. **Script do Supabase fora das migrations.** As extensões não existem no Postgres dos testes nem no local. O script fica em `Migrations/Scripts/`, pode ser rodado de novo sem duplicar os agendamentos e traz o comando para desligar.
6. **ReadyToRun só no `Dockerfile`, para `linux-x64`.** O build local e o dos testes continuam iguais.
7. **Permissão guardada por 2 horas.** É o máximo que o Chrome aceita. Vale só para o endereço já permitido.
8. **`public/tema.js` continua sendo a fonte.** No build, um plugin coloca o conteúdo na página e calcula o hash do mesmo texto. Os testes atuais continuam lendo o arquivo.
9. **Hash, e não `'unsafe-inline'`, para scripts.** Um script injetado continua bloqueado.
10. **`/assets` guardado por 7 dias (`max-age=604800`), e fora do redirecionamento para o `index.html`.** Hoje um arquivo que não existe mais devolve a página do site; guardada, ela ficaria no lugar do arquivo. O prazo seria de um ano, mas em produção a Vercel mandou o mesmo cabeçalho no 404: se uma publicação fosse desfeita, quem recebeu o 404 ficaria sem o arquivo por um ano.

## Risks / Trade-offs

- [Outro serviço grátis no Render gasta as horas e tudo para até o mês seguinte] → conferir a conta antes de rodar o script.
- [Supabase ou o agendador para] → a API volta a dormir, como hoje, e liga mais rápido.
- [Resposta 404 de `/assets` também ser guardada] → aconteceu. A prévia da Vercel pede login e só deu para ver em produção; o prazo caiu para 7 dias.
- [Mudar os endereços permitidos na API demora até 2 horas para valer em quem já abriu o site] → aceito, porque o endereço raramente muda.
- [Hash errado bloqueia o script do tema] → teste que calcula o hash do script na página montada, e o Lighthouse do CI abre o build real.

## Migration Plan

1. Merge e publicação da API e do site.
2. Conferir `/api/saude` em produção.
3. O Cauã roda o script no SQL Editor do Supabase.
4. Conferir as execuções e abrir o site depois de mais de 15 minutos parado.

Para voltar atrás: rodar o comando de desligar do script e reverter o PR.

## Resultado das medidas

- API ligar, sem contar os dados: de 15,0 s para 9,9 s, na mesma simulação da proposta.
- Login na tela: 0,88 s na primeira visita e 0,67 s nas seguintes, com 200 ms por resposta.
- Lighthouse do CI: 95 ou mais em desempenho no celular nas telas lidas do registro (login, Visão geral, Transações e Análise).
