using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Test.Integration.Migrations;

/// <summary>No Postgres de verdade: o banco em memória não confere as ligações entre as tabelas.</summary>
[Collection(PostgresMigrationCollection.Nome)]
public sealed class ExcluirContaTests
{
    private static readonly DateOnly Hoje = DateOnly.FromDateTime(DateTime.UtcNow);

    [Fact]
    public async Task ApagaTudoDaConta_ENaoMexeNaOutra()
    {
        await using var context = await new PostgresMigrationFixture().CreateContextAsync();
        await context.Database.MigrateAsync();
        var ana = await ContaCompletaAsync(context, "ana@excluir.local");
        var bia = await ContaCompletaAsync(context, "bia@excluir.local");
        var antes = await LinhasAsync(context, bia);
        (await LinhasAsync(context, ana)).Should().Equal(antes).And.NotContain(0);
        context.ChangeTracker.Clear();

        await new UsuarioRepository(context).ExcluirComTudoAsync(await context.Usuario.SingleAsync(u => u.Id == ana));

        context.ChangeTracker.Clear();
        (await LinhasAsync(context, ana)).Should().OnlyContain(linhas => linhas == 0);
        (await LinhasAsync(context, bia)).Should().Equal(antes);
        (await context.Parcela.CountAsync()).Should().Be(3);
    }

    private static async Task<int> ContaCompletaAsync(ApplicationDBContext context, string email)
    {
        var categoria = await context.Categoria.FirstAsync(c => c.Finalidade == FinalidadeCategoria.Despesa);
        var usuario = new Usuario("Conta Teste", new DateOnly(1990, 1, 1), email, "hash");
        var cartao = new Cartao("Nubank", "cartao-roxo", 10, 17, usuario);
        var recorrencia = new Recorrencia("Academia", 90, TipoTransacao.Despesa, categoria, usuario, Hoje, Hoje, null, cartao);
        var compra = new CompraParcelada("Notebook", 300, 3, Hoje, cartao, categoria, usuario);
        for (var numero = 1; numero <= 3; numero++)
            context.Add(new Parcela(numero, 100, Hoje.AddMonths(numero), compra));
        context.AddRange(usuario, cartao, recorrencia, compra,
            new Transacao("Mercado", 50, TipoTransacao.Despesa, categoria, usuario, Hoje, cartao),
            Transacao.DaRecorrencia(recorrencia, Hoje));
        await context.SaveChangesAsync();
        context.AddRange(
            new Meta(usuario.Id, "Reserva", 1000, null, Hoje),
            new PagamentoFatura(usuario.Id, cartao.Id, Hoje, 100, Hoje, Hoje),
            new LembreteEnviado(usuario.Id, cartao.Id, Hoje, DateTime.UtcNow),
            new Orcamento(usuario.Id, categoria, 500),
            new TokenRecuperacaoSenha(usuario.Id, $"senha-{usuario.Id}", DateTime.UtcNow, DateTime.UtcNow.AddHours(1)),
            new TokenConfirmacaoEmail(usuario.Id, $"email-{usuario.Id}", DateTime.UtcNow, DateTime.UtcNow.AddHours(1), null));
        await context.SaveChangesAsync();
        await context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."CategoriaAntiga" ("Tabela", "ItemId", "CategoriaId", "Descricao", "Finalidade", "UsuarioId")
            VALUES ('Transacao', 1, 1, 'Feira', 1, {usuario.Id})
            """);
        return usuario.Id;
    }

    /// <summary>Linhas da conta em toda tabela que tem a coluna UsuarioId, inclusive as que forem criadas depois.</summary>
    private static async Task<List<int>> LinhasAsync(ApplicationDBContext context, int id)
    {
        var tabelas = await context.Database.SqlQuery<string>($"""
            SELECT c.table_name::text AS "Value" FROM information_schema.columns c
            JOIN information_schema.tables t ON t.table_schema = c.table_schema AND t.table_name = c.table_name AND t.table_type = 'BASE TABLE'
            WHERE c.table_schema = 'public' AND c.column_name = 'UsuarioId' AND c.table_name <> 'Categoria' ORDER BY 1
            """).ToListAsync();
        var linhas = new List<int> { await context.Usuario.CountAsync(u => u.Id == id) };
        foreach (var tabela in tabelas)
            linhas.AddRange(await context.Database.SqlQueryRaw<int>(
                "SELECT COUNT(*)::int AS \"Value\" FROM public.\"" + tabela + "\" WHERE \"UsuarioId\" = {0}", id).ToListAsync());
        return linhas;
    }
}
