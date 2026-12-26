-- O Render desliga a API depois de 15 minutos sem uso, e ela demora para ligar de novo.
-- Este script agenda uma chamada a cada 10 minutos. Não muda nenhuma tabela do Octapod.
-- Rodar no SQL Editor do Supabase, depois que /api/saude estiver em produção. Pode rodar mais de uma vez.
--
-- ATENÇÃO: a API ligada o mês inteiro usa até 744 das 750 horas grátis do Render.
-- Se houver outro serviço grátis na mesma conta, as horas acabam antes e os dois param até o mês seguinte.
--
-- Para desligar:
--   SELECT cron.unschedule('manter-api-acordada');
--   SELECT cron.unschedule('limpar-historico-do-agendador');

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Espera até 60 segundos, porque a API pode estar ligando.
SELECT cron.schedule(
  'manter-api-acordada',
  '*/10 * * * *',
  $$SELECT net.http_get(url := 'https://controle-financeiro-api-vspa.onrender.com/api/saude', timeout_milliseconds := 60000)$$
);

-- O agendador guarda cada execução. Aos domingos, apaga as que têm mais de 7 dias.
SELECT cron.schedule(
  'limpar-historico-do-agendador',
  '0 6 * * 0',
  $$DELETE FROM cron.job_run_details WHERE end_time < now() - interval '7 days'$$
);

-- Deve mostrar os dois agendamentos.
SELECT jobname, schedule, active FROM cron.job ORDER BY jobname;
