-- Modo claro ou escuro escolhido em cada conta. Vazio nas contas atuais: vale o modo do aparelho.
-- Pode rodar mais de uma vez.

ALTER TABLE public."Usuario" ADD COLUMN IF NOT EXISTS "Tema" character varying(10) NULL;
