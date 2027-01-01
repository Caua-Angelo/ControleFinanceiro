-- Página Usuários: o bloqueio de uma conta e o dia do último acesso.
-- Só acrescenta duas colunas vazias. Não altera nem apaga nenhum dado. Pode rodar mais de uma vez.

-- Se o banco estiver ocupado, desiste em 5 segundos em vez de travar o site.
SET LOCAL lock_timeout = '5s';

ALTER TABLE public."Usuario" ADD COLUMN IF NOT EXISTS "BloqueadoEm" timestamp with time zone NULL;
ALTER TABLE public."Usuario" ADD COLUMN IF NOT EXISTS "UltimoAcesso" date NULL;
