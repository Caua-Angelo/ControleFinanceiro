# Design

## Decisions

1. **GitHub Actions em um repositório privado só para isso.** O Supabase documenta esse caminho e avisa para nunca usar repositório público.
2. **`pg_dump` do esquema `public`, em formato próprio.** Só as tabelas do Octapod. O login do app fica na tabela `Usuario`, e não no serviço de contas do Supabase.
3. **Usuário `backup_octapod` com `BYPASSRLS` e só `SELECT` no esquema `public`.** Sem `BYPASSRLS`, a proteção das tabelas faria a cópia falhar. O Supabase recomenda `pg_read_all_data`, que também leria os esquemas internos; aqui não é preciso. As tabelas novas já nascem liberadas para leitura. Se uma escapar, a cópia falha e o aviso chega.
4. **Conexão pelo Session pooler,** porque o endereço direto só atende IPv6 e o GitHub usa IPv4.
5. **GPG com AES-256 e uma frase secreta.** O Git para Windows já traz o GPG, então dá para abrir a cópia sem instalar nada.
6. **Cópias em Releases, e não em commits.** Assim uma cópia antiga é apagada de verdade. Os artefatos do Actions foram descartados porque vencem por data: se a rotina parasse, todas as cópias sumiriam em 30 dias.
7. **Conferência a cada cópia:** descriptografar, restaurar em um Postgres temporário da mesma versão, e comparar a quantidade de linhas de cada tabela com a gravada no momento da cópia. Banco sem usuários ou sem transações conta como falha.
8. **Quatro horários por dia, uma cópia.** A documentação do GitHub diz que um horário agendado pode atrasar ou ser descartado, e nesse caso não há execução nem e-mail. Cada horário agendado começa olhando se já existe uma cópia com a data de hoje, em Fortaleza. Uma cópia pedida à mão é sempre feita. A verificação usa só os nomes das cópias, sem entrar no banco.
9. **Nada de dados no registro da execução:** só o nome das tabelas e a quantidade de linhas.

## Risks / Trade-offs

- **Frase secreta perdida** → as cópias não abrem. Ela fica com o Cauã, fora do GitHub.
- **Conta do GitHub invadida** → quem entrar baixa as cópias, mas elas estão criptografadas. Os campos secretos não podem ser lidos pela tela, mas quem controla a conta consegue criar uma rotina que os usa. A verificação em duas etapas reduz esse risco.
- **Até um dia de lançamentos perdidos** → é o intervalo entre as cópias.
- **O GitHub descartar os quatro horários do dia** → não há aviso, e a cópia fica para o dia seguinte. Um serviço de fora poderia vigiar isso, mas precisaria de uma chave do GitHub.
- **GitHub desligar a rotina sem avisar** → a regra de 60 dias sem atividade vale para repositórios públicos, e este é privado.

## Verificado antes da proposta

Em um Postgres do Supabase local, com dados fictícios: o usuário de leitura copiou as tabelas protegidas, leu uma tabela criada depois dele, e não conseguiu apagar transações nem ler as contas internas do Supabase. A cópia criptografada foi aberta e restaurada em outro Postgres.
