-- Octapod: usuário do backup automático
-- Troque a senha na linha marcada e rode tudo de uma vez: no SQL Editor do Supabase (Run) ou no DBeaver (Alt+X).
-- Cria um usuário que só lê as tabelas do Octapod. Nenhum dado muda.
-- Pode rodar mais de uma vez: a senha passa a ser a da última vez. Não salve este arquivo com a senha dentro.

DO $$
DECLARE
  -- Só letras e números, com pelo menos 20 caracteres.
  senha text DEFAULT 'TROQUE_AQUI';
BEGIN
  IF length(senha) < 20 OR senha ~ '[^A-Za-z0-9]' THEN
    RAISE EXCEPTION 'Nada foi alterado: troque a senha por outra só com letras e números, com pelo menos 20 caracteres.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'backup_octapod') THEN
    CREATE ROLE backup_octapod;
  END IF;

  -- Sem BYPASSRLS, a proteção das tabelas (RLS) barraria a cópia.
  EXECUTE format('ALTER ROLE backup_octapod LOGIN BYPASSRLS PASSWORD %L', senha);
  ALTER ROLE backup_octapod SET default_transaction_read_only = on;

  GRANT USAGE ON SCHEMA public TO backup_octapod;
  GRANT SELECT ON ALL TABLES IN SCHEMA public TO backup_octapod;
  GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO backup_octapod;

  -- As tabelas criadas daqui em diante também entram na cópia.
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO backup_octapod;
  ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON SEQUENCES TO backup_octapod;
END $$;
