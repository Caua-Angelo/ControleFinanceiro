-- Cada limite passa a ser em reais ou em % da receita, e pode não ter categoria (limite do total de gastos).
-- Não altera nem apaga os limites que já existem. Pode rodar mais de uma vez.

ALTER TABLE public."Orcamento" ADD COLUMN IF NOT EXISTS "Percentual" numeric(5,2);
ALTER TABLE public."Orcamento" ALTER COLUMN "Valor" DROP NOT NULL;
ALTER TABLE public."Orcamento" ALTER COLUMN "CategoriaId" DROP NOT NULL;

ALTER TABLE public."Orcamento" DROP CONSTRAINT IF EXISTS "CK_Orcamento_ValorOuPercentual";
ALTER TABLE public."Orcamento" ADD CONSTRAINT "CK_Orcamento_ValorOuPercentual"
    CHECK (num_nonnulls("Valor", "Percentual") = 1);

-- Um limite do total por conta.
CREATE UNIQUE INDEX IF NOT EXISTS "IX_Orcamento_UsuarioId_Total"
    ON public."Orcamento" ("UsuarioId")
    WHERE "CategoriaId" IS NULL;
