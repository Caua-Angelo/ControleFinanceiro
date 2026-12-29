using ControleFinanceiro.Infra.Data.Migrations;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Fixtures;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace ControleFinanceiro.Test.Integration.Migrations;

[Collection(PostgresMigrationCollection.Nome)]
public sealed class CategoriasFixasMigrationTests
{
    [Fact]
    public async Task BancoVazio_FicaComAs33Categorias()
    {
        await using var context = await PrepararAsync();

        await MigrarAsync(context);

        var porTipo = await context.Categoria.GroupBy(c => c.Finalidade).Select(g => new { Tipo = (int)g.Key, Total = g.Count() }).ToListAsync();
        porTipo.OrderBy(t => t.Tipo).Select(t => t.Total).Should().Equal(20, 7, 6);
        (await context.Categoria.CountAsync(c => c.UsuarioId != null)).Should().Be(0);
    }

    // A tabela aprovada pelo Cauã em 24/12/2026, com as 17 categorias que existiam em produção.
    [Theory]
    [InlineData("Alimentação", 1, false, "Restaurantes e delivery")]
    [InlineData("Contas", 1, false, "Contas da casa")]
    [InlineData("Dívidas", 1, false, "Empréstimos e dívidas")]
    [InlineData("Família", 1, false, "Família e filhos")]
    [InlineData("Investimento", 1, false, "Outros")]
    [InlineData("Outros", 1, true, "Outros")]
    [InlineData("Periféricos", 1, true, "Casa e eletrônicos")]
    [InlineData("Roupas", 1, false, "Roupas e acessórios")]
    [InlineData("Saúde", 1, false, "Saúde")]
    [InlineData("Transporte", 1, true, "Transporte")]
    [InlineData("Dividendos", 2, false, "Rendimentos")]
    [InlineData("Hora extra", 2, false, "Freelance e extras")]
    [InlineData("Salário", 2, false, "Salário")]
    [InlineData("Ações", 3, true, "Ações e fundos")]
    [InlineData("Estudo", 3, true, "Outros investimentos")]
    [InlineData("Livros", 3, true, "Outros investimentos")]
    [InlineData("Reserva de emergência", 3, true, "Reserva de emergência")]
    // Outras grafias e nomes sem equivalente.
    [InlineData(" SAUDE ", 1, true, "Saúde")]
    [InlineData("AÇÕES", 3, true, "Ações e fundos")]
    [InlineData("Barbearia", 1, true, "Outros")]
    [InlineData("Mesada", 2, true, "Outras receitas")]
    public async Task CadaAntiga_VaiParaAFixaDoMesmoTipo(string antiga, int tipo, bool comDono, string nova)
    {
        await using var context = await PrepararAsync();
        var usuario = await UsuarioAsync(context, "ana@teste.local");
        var categoria = await CategoriaAsync(context, antiga, tipo, comDono ? usuario : null);
        var transacao = await TransacaoAsync(context, usuario, categoria, tipo);

        await MigrarAsync(context);

        // Só as colunas que existiam nesta migration: o modelo atual já tem outras, como a quantidade.
        var depois = await context.Transacao.AsNoTracking().Where(t => t.Id == transacao)
            .Select(t => new { t.Categoria.Descricao, t.Categoria.Finalidade, t.Categoria.UsuarioId })
            .SingleAsync();
        depois.Descricao.Should().Be(nova);
        ((int)depois.Finalidade).Should().Be(tipo);
        depois.UsuarioId.Should().BeNull();
        (await context.Categoria.CountAsync()).Should().Be(33);
    }

    [Fact]
    public async Task AsQuatroTabelas_TrocamDeCategoria_SemMudarOResto()
    {
        await using var context = await PrepararAsync();
        var ana = await UsuarioAsync(context, "ana@teste.local");
        var categoria = await CategoriaAsync(context, "Roupas", 1, null);
        await TransacaoAsync(context, ana, categoria, 1);
        await context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."Cartao" ("Nome", "Imagem", "DiaFechamento", "DiaVencimento", "UsuarioId") VALUES ('Nubank', 'roxo', 3, 10, {ana});
            INSERT INTO public."CompraParcelada" ("Descricao", "ValorTotal", "QuantidadeParcelas", "DataCompra", "CartaoId", "CategoriaId", "UsuarioId")
            SELECT 'Tenis', 300, 3, DATE '2026-12-01', "Id", {categoria}, {ana} FROM public."Cartao";
            INSERT INTO public."Recorrencia" ("Descricao", "Valor", "Tipo", "DiaDoMes", "ProximaData", "Pausada", "CategoriaId", "UsuarioId")
            VALUES ('Clube', 50, 2, 5, DATE '2027-01-05', false, {categoria}, {ana});
            """);
        await LimiteAsync(context, ana, categoria, 250m);

        await MigrarAsync(context);

        var nova = (await context.Categoria.AsNoTracking().SingleAsync(c => c.Descricao == "Roupas e acessórios")).Id;
        var transacao = await context.Transacao.AsNoTracking().Select(t => new { t.CategoriaId, t.Valor, t.Descricao, t.Data }).SingleAsync();
        transacao.CategoriaId.Should().Be(nova);
        transacao.Valor.Should().Be(10m);
        transacao.Descricao.Should().Be("Item");
        transacao.Data.Should().Be(new DateOnly(2026, 12, 9));
        (await context.CompraParcelada.AsNoTracking().SingleAsync()).CategoriaId.Should().Be(nova);
        (await context.Recorrencia.AsNoTracking().SingleAsync()).CategoriaId.Should().Be(nova);
        // O modelo atual lê a coluna "Percentual", que só existe na migration seguinte.
        await context.GetService<IMigrator>().MigrateAsync(PostgresMigrationFixture.LimitesEmPercentualMigration);
        var limite = await context.Orcamento.AsNoTracking().SingleAsync();
        limite.CategoriaId.Should().Be(nova);
        limite.Valor.Should().Be(250m);

        (await CopiasAsync(context)).Should().BeEquivalentTo(
            "Categoria:Roupas:", "Transacao:Roupas:", "CompraParcelada:Roupas:", "Recorrencia:Roupas:", "Orcamento:Roupas:250.00");
    }

    [Fact]
    public async Task LimitesQueCaemNaMesma_SaoSomadosSoNaPropriaConta()
    {
        await using var context = await PrepararAsync();
        var ana = await UsuarioAsync(context, "ana@teste.local");
        var bia = await UsuarioAsync(context, "bia@teste.local");
        // "Lazer" já é básica e continua com o mesmo Id; "lazer" é da Ana.
        var basica = await CategoriaAsync(context, "Lazer", 1, null);
        var daAna = await CategoriaAsync(context, "lazer", 1, ana);
        await LimiteAsync(context, ana, basica, 300m);
        await LimiteAsync(context, ana, daAna, 200m);
        await LimiteAsync(context, bia, basica, 90m);

        await MigrarAsync(context);

        // O modelo atual lê a coluna "Percentual", que só existe na migration seguinte.
        await context.GetService<IMigrator>().MigrateAsync(PostgresMigrationFixture.LimitesEmPercentualMigration);
        var limites = await context.Orcamento.AsNoTracking().ToListAsync();
        limites.Should().OnlyContain(o => o.CategoriaId == basica);
        limites.Single(o => o.UsuarioId == ana).Valor.Should().Be(500m);
        limites.Single(o => o.UsuarioId == bia).Valor.Should().Be(90m);
        (await CopiasAsync(context)).Should().BeEquivalentTo("Categoria:lazer:", "Orcamento:Lazer:300.00", "Orcamento:lazer:200.00");
    }

    [Fact]
    public async Task RodarDeNovo_NaoMudaNada_ERecolheACategoriaCriadaDepois()
    {
        await using var context = await PrepararAsync();
        var ana = await UsuarioAsync(context, "ana@teste.local");
        await TransacaoAsync(context, ana, await CategoriaAsync(context, "Mercado", 1, ana), 1);
        await MigrarAsync(context);
        var ids = await context.Categoria.AsNoTracking().Select(c => c.Id).OrderBy(i => i).ToListAsync();
        var copias = await CopiasAsync(context);

        await RodarScriptAsync(context);
        (await context.Categoria.AsNoTracking().Select(c => c.Id).OrderBy(i => i).ToListAsync()).Should().Equal(ids);
        (await CopiasAsync(context)).Should().BeEquivalentTo(copias);

        // Criada pela API antiga, entre o script e a publicação.
        await TransacaoAsync(context, ana, await CategoriaAsync(context, "Transporte", 1, ana), 1);
        await RodarScriptAsync(context);

        (await context.Categoria.CountAsync()).Should().Be(33);
        (await context.Transacao.AsNoTracking().Select(t => t.Categoria.Descricao).ToListAsync()).Should().BeEquivalentTo("Mercado", "Transporte");
    }

    private static async Task<ApplicationDBContext> PrepararAsync()
    {
        var context = await new PostgresMigrationFixture().CreateContextAsync();
        await context.GetService<IMigrator>().MigrateAsync(PostgresMigrationFixture.ImportacaoMigration);
        return context;
    }

    private static Task MigrarAsync(ApplicationDBContext context) =>
        context.GetService<IMigrator>().MigrateAsync(PostgresMigrationFixture.CategoriasFixasMigration);

    private static async Task RodarScriptAsync(ApplicationDBContext context)
    {
        await using var transacao = await context.Database.BeginTransactionAsync();
        await context.Database.ExecuteSqlRawAsync(CategoriasFixas.Script());
        await transacao.CommitAsync();
    }

    private static async Task<int> UsuarioAsync(ApplicationDBContext context, string email) =>
        (await PostgresMigrationFixture.InserirUsuarioLegadoAsync(context, email)).Id;

    // Com o Id escrito, como numa categoria cadastrada à mão: a sequência fica para trás.
    private static async Task<int> CategoriaAsync(ApplicationDBContext context, string descricao, int tipo, int? dono) =>
        (await context.Database.SqlQuery<int>($"""
            INSERT INTO public."Categoria" ("Id", "Descricao", "Finalidade", "UsuarioId")
            SELECT COALESCE(max("Id"), 0) + 1, {descricao}, {tipo}, {dono} FROM public."Categoria"
            RETURNING "Id" AS "Value"
            """).ToListAsync()).Single();

    // Na transação, Receita é 1 e Despesa é 2, ao contrário da categoria.
    private static async Task<int> TransacaoAsync(ApplicationDBContext context, int usuario, int categoria, int finalidade) =>
        (await context.Database.SqlQuery<int>($"""
            INSERT INTO public."Transacao" ("Descricao", "Valor", "Tipo", "Data", "CategoriaId", "UsuarioId")
            VALUES ('Item', 10, {(finalidade == 3 ? 3 : 3 - finalidade)}, DATE '2026-12-09', {categoria}, {usuario})
            RETURNING "Id" AS "Value"
            """).ToListAsync()).Single();

    private static Task LimiteAsync(ApplicationDBContext context, int usuario, int categoria, decimal valor) =>
        context.Database.ExecuteSqlAsync($"""
            INSERT INTO public."Orcamento" ("UsuarioId", "CategoriaId", "Valor") VALUES ({usuario}, {categoria}, {valor})
            """);

    private static async Task<List<string>> CopiasAsync(ApplicationDBContext context) =>
        await context.Database.SqlQuery<string>($"""
            SELECT "Tabela" || ':' || "Descricao" || ':' || COALESCE("Limite"::text, '') AS "Value" FROM public."CategoriaAntiga"
            """).ToListAsync();
}
