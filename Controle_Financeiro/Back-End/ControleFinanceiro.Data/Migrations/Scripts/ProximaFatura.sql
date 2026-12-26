-- Opção "Mostrar a próxima fatura depois do vencimento" de cada conta. Desligada nas contas atuais.
-- Pode rodar mais de uma vez.

ALTER TABLE public."Usuario" ADD COLUMN IF NOT EXISTS "MostrarProximaFatura" boolean NOT NULL DEFAULT false;
