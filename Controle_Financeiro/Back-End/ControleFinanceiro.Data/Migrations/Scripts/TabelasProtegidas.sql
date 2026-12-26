-- Fecha o acesso público do Supabase às tabelas. Não altera nenhum dado. Pode rodar mais de uma vez.
-- Nunca usar FORCE ROW LEVEL SECURITY: ele barraria também a API, que entra como dona das tabelas.

-- Se o banco estiver ocupado, desiste em 5 segundos em vez de travar o site.
SET LOCAL lock_timeout = '5s';

-- A API já usa a tabela Meta com a proteção ligada, porque entra com o usuário dono dela.
-- Se alguma tabela tiver outro dono, para aqui, pois a API poderia deixar de ler essa tabela.
DO $$
DECLARE
  outra text;
BEGIN
  SELECT string_agg(tablename, ', ') INTO outra
  FROM pg_tables
  WHERE schemaname = 'public'
    AND tablename IN ('Cartao', 'Categoria', 'CompraParcelada', 'Parcela', 'Transacao', 'Usuario', '__EFMigrationsHistory')
    AND tableowner <> (SELECT tableowner FROM pg_tables WHERE schemaname = 'public' AND tablename = 'Meta');
  IF outra IS NOT NULL THEN
    RAISE EXCEPTION 'Nada foi alterado: estas tabelas têm outro dono: %', outra;
  END IF;
END $$;

ALTER TABLE public."Cartao" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Categoria" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."CompraParcelada" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Parcela" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Transacao" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Usuario" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."__EFMigrationsHistory" ENABLE ROW LEVEL SECURITY;

-- Já estão protegidas em produção. Ficam aqui para um banco novo nascer igual.
ALTER TABLE public."CategoriaAntiga" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Meta" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Orcamento" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Recorrencia" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."TokenConfirmacaoEmail" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."TokenRecuperacaoSenha" ENABLE ROW LEVEL SECURITY;
