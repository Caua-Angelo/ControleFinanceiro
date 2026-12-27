-- A data de nascimento passa a ser opcional. Não apaga nem muda nenhuma data já informada.
-- Pode rodar mais de uma vez.

ALTER TABLE public."Usuario" ALTER COLUMN "DataNascimento" DROP NOT NULL;
