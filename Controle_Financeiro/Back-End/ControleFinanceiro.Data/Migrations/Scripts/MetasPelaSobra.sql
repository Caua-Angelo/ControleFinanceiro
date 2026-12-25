-- Cada meta ganha o mês em que a sobra começa a contar e a posição na ordem.
-- As metas que já existem mantêm o valor guardado e começam a contar no mês atual. Pode rodar mais de uma vez.

ALTER TABLE public."Meta" ADD COLUMN IF NOT EXISTS "Desde" date NOT NULL
    DEFAULT (date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo'))::date;

-- Com a mesma ordem, vale a de criação.
ALTER TABLE public."Meta" ADD COLUMN IF NOT EXISTS "Ordem" integer NOT NULL DEFAULT 0;
