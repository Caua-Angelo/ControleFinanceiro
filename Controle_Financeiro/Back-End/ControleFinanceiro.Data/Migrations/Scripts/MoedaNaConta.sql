-- Moeda em que os valores aparecem em cada conta. Vazia nas contas atuais: vale o real.
-- Só cria uma coluna: não altera nem apaga nenhum dado. Pode rodar mais de uma vez.

-- Se o banco estiver ocupado, desiste em 5 segundos em vez de travar o site.
SET LOCAL lock_timeout = '5s';

ALTER TABLE public."Usuario" ADD COLUMN IF NOT EXISTS "Moeda" character varying(3) NULL;
