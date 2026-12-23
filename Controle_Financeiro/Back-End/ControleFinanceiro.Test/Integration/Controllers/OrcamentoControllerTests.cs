using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Application.DTO.Orcamento;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class OrcamentoControllerTests : IClassFixture<CustomWebApplicationFactory>
{
    private const string Rota = "/api/orcamentos";
    private readonly CustomWebApplicationFactory _factory;

    public OrcamentoControllerTests(CustomWebApplicationFactory factory) => _factory = factory;

    private static OrcamentoDTO Limite(int categoriaId, decimal valor) => new() { CategoriaId = categoriaId, Valor = valor };

    private static async Task<List<OrcamentoDTO>> ListarAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<OrcamentoDTO>>(Rota))!;

    private static async Task<int> CriarCategoriaAsync(HttpClient client, string descricao, FinalidadeCategoria finalidade = FinalidadeCategoria.Despesa)
    {
        var resposta = await client.PostAsJsonAsync("/api/categorias", new CategoriaIncluirDTO { Descricao = descricao, Finalidade = finalidade });
        resposta.StatusCode.Should().Be(HttpStatusCode.Created);
        return (await resposta.Content.ReadFromJsonAsync<CategoriaConsultarDTO>())!.Id;
    }

    private async Task<(HttpClient Client, int Mercado, int Lazer)> CriarContaAsync()
    {
        var client = (await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.210")).Client;
        return (client, await CriarCategoriaAsync(client, "Mercado"), await CriarCategoriaAsync(client, "Lazer"));
    }

    [Fact]
    public async Task SemToken_Retorna401() =>
        (await _factory.CreateClient().GetAsync(Rota)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

    [Fact]
    public async Task Definir_GravaTrocaETira()
    {
        var (client, mercado, lazer) = await CriarContaAsync();
        (await ListarAsync(client)).Should().BeEmpty();

        var resposta = await client.PutAsJsonAsync(Rota, new[] { Limite(mercado, 800m), Limite(lazer, 300m) });

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        (await resposta.Content.ReadFromJsonAsync<List<OrcamentoDTO>>())
            .Should().BeEquivalentTo([Limite(mercado, 800m), Limite(lazer, 300m)]);

        // "Lazer" não vem na lista e fica sem limite.
        await client.PutAsJsonAsync(Rota, new[] { Limite(mercado, 950.50m) });
        (await ListarAsync(client)).Should().BeEquivalentTo([Limite(mercado, 950.50m)]);

        await client.PutAsJsonAsync(Rota, Array.Empty<OrcamentoDTO>());
        (await ListarAsync(client)).Should().BeEmpty();
    }

    [Fact]
    public async Task Definir_UmValorInvalido_NaoGravaNenhum()
    {
        var (client, mercado, lazer) = await CriarContaAsync();
        await client.PutAsJsonAsync(Rota, new[] { Limite(mercado, 800m) });

        var resposta = await client.PutAsJsonAsync(Rota, new[] { Limite(mercado, 900m), Limite(lazer, 0m) });

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("O limite deve ser maior que zero.");
        (await ListarAsync(client)).Should().BeEquivalentTo([Limite(mercado, 800m)]);
    }

    [Fact]
    public async Task Definir_CategoriaRepetidaOuDeReceita_Recusa()
    {
        var (client, mercado, _) = await CriarContaAsync();
        var salario = await CriarCategoriaAsync(client, "Salário", FinalidadeCategoria.Receita);

        var repetida = await client.PutAsJsonAsync(Rota, new[] { Limite(mercado, 800m), Limite(mercado, 900m) });
        var receita = await client.PutAsJsonAsync(Rota, new[] { Limite(salario, 800m) });

        repetida.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        receita.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ListarAsync(client)).Should().BeEmpty();
    }
}
