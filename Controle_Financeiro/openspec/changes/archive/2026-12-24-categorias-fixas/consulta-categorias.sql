-- Octapod: categorias que existem hoje e quantas vezes cada uma é usada.
-- Cole no Supabase > SQL Editor e clique em Run. Só lê, não altera nada.
-- "contas" = quantas contas têm uma categoria com esse nome. "basicas" = quantas já valem para todas as contas.

SELECT
    trim(c."Descricao") AS categoria,
    CASE c."Finalidade" WHEN 1 THEN 'Despesa' WHEN 2 THEN 'Receita' WHEN 3 THEN 'Investimento' END AS tipo,
    count(DISTINCT c."UsuarioId") AS contas,
    count(*) FILTER (WHERE c."UsuarioId" IS NULL) AS basicas,
    sum((SELECT count(*) FROM public."Transacao" x WHERE x."CategoriaId" = c."Id")) AS transacoes,
    sum((SELECT count(*) FROM public."CompraParcelada" x WHERE x."CategoriaId" = c."Id")) AS parceladas,
    sum((SELECT count(*) FROM public."Recorrencia" x WHERE x."CategoriaId" = c."Id")) AS recorrentes,
    sum((SELECT count(*) FROM public."Orcamento" x WHERE x."CategoriaId" = c."Id")) AS limites
FROM public."Categoria" c
GROUP BY trim(c."Descricao"), c."Finalidade"
ORDER BY c."Finalidade", categoria;
