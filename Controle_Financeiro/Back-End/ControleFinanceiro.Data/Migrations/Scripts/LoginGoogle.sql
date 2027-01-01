-- Login pelo Google: o identificador da conta do Google e contas sem senha.
-- Não altera nem apaga nenhum dado, e as senhas atuais continuam valendo. Pode rodar mais de uma vez.

-- Se o banco estiver ocupado, desiste em 5 segundos em vez de travar o site.
SET LOCAL lock_timeout = '5s';

ALTER TABLE public."Usuario" ADD COLUMN IF NOT EXISTS "GoogleId" character varying(255) NULL;
ALTER TABLE public."Usuario" ALTER COLUMN "HashSenha" DROP NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "IX_Usuario_GoogleId" ON public."Usuario" ("GoogleId");
