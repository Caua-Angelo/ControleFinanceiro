-- Marca a despesa que é dinheiro devolvido (estorno ou reembolso). Desmarcada em todos os lançamentos atuais.
-- Com ela, o valor devolvido diminui os gastos da categoria e a fatura do cartão.
-- Só cria uma coluna: não altera nem apaga nenhum dado. Pode rodar mais de uma vez.

-- Se o banco estiver ocupado, desiste em 5 segundos em vez de travar o site.
SET LOCAL lock_timeout = '5s';

ALTER TABLE public."Transacao" ADD COLUMN IF NOT EXISTS "Devolucao" boolean NOT NULL DEFAULT false;
