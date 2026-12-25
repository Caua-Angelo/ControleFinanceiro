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

    private static OrcamentoDTO Percentual(int? categoriaId, decimal percentual) => new() { CategoriaId = categoriaId, Percentual = percentual };

    private static async Task<List<OrcamentoDTO>> ListarAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<OrcamentoDTO>>(Rota))!;

    private async Task<(HttpClient Client, int Mercado, int Lazer)> CriarContaAsync()
    {
        var client = (await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.210")).Client;
        return (client, await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado"), await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Lazer"));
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
        var salario = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Salário", FinalidadeCategoria.Receita);

        var repetida = await client.PutAsJsonAsync(Rota, new[] { Limite(mercado, 800m), Limite(mercado, 900m) });
        var receita = await client.PutAsJsonAsync(Rota, new[] { Limite(salario, 800m) });

        repetida.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        receita.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ListarAsync(client)).Should().BeEmpty();
    }

    [Fact]
    public async Task Definir_PercentualETotal_GravaTrocaETira()
    {
        var (client, mercado, lazer) = await CriarContaAsync();
        await client.PutAsJsonAsync(Rota, new[] { Limite(mercado, 800m) });

        var resposta = await client.PutAsJsonAsync(Rota, new[] { Percentual(null, 60m), Percentual(mercado, 12.5m), Limite(lazer, 200m) });

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        (await ListarAsync(client)).Should().BeEquivalentTo([Percentual(null, 60m), Percentual(mercado, 12.5m), Limite(lazer, 200m)]);

        // O total troca para reais, e "Mercado" fica sem limite.
        await client.PutAsJsonAsync(Rota, new[] { new OrcamentoDTO { Valor = 3000m }, Limite(lazer, 200m) });
        (await ListarAsync(client)).Should().BeEquivalentTo([new OrcamentoDTO { Valor = 3000m }, Limite(lazer, 200m)]);

        await client.PutAsJsonAsync(Rota, new[] { Limite(lazer, 200m) });
        (await ListarAsync(client)).Should().BeEquivalentTo([Limite(lazer, 200m)]);
    }

    [Fact]
    public async Task Definir_PercentualAcimaDe100OuTotalRepetido_NaoGravaNenhum()
    {
        var (client, mercado, _) = await CriarContaAsync();
        await client.PutAsJsonAsync(Rota, new[] { Percentual(null, 60m) });

        var acima = await client.PutAsJsonAsync(Rota, new[] { Percentual(null, 50m), Percentual(mercado, 101m) });
        var repetido = await client.PutAsJsonAsync(Rota, new[] { Percentual(null, 50m), Percentual(null, 40m) });

        acima.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(acima)).Should().Be("O limite não pode passar de 100% da receita.");
        repetido.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ListarAsync(client)).Should().BeEquivalentTo([Percentual(null, 60m)]);
    }

    [Fact]
    public async Task Total_CadaContaVeSoOSeu()
    {
        var (primeira, _, _) = await CriarContaAsync();
        var (segunda, _, _) = await CriarContaAsync();

        await primeira.PutAsJsonAsync(Rota, new[] { Percentual(null, 60m) });
        await segunda.PutAsJsonAsync(Rota, new[] { Percentual(null, 80m) });

        (await ListarAsync(primeira)).Should().BeEquivalentTo([Percentual(null, 60m)]);
        (await ListarAsync(segunda)).Should().BeEquivalentTo([Percentual(null, 80m)]);
    }
}
