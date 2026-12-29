-- Quantidade comprada ou vendida em cada investimento e venda. Vazia nos lançamentos atuais.
-- Com ela, o site calcula o preço médio e conta só o lucro da venda como receita.
-- Só cria uma coluna: não altera nem apaga nenhum dado. Pode rodar mais de uma vez.

-- Se o banco estiver ocupado, desiste em 5 segundos em vez de travar o site.
SET LOCAL lock_timeout = '5s';

ALTER TABLE public."Transacao" ADD COLUMN IF NOT EXISTS "Quantidade" numeric(20,8) NULL;
