using ControleFinanceiro.Application.DTO.Meta;
using ControleFinanceiro.Application.DTO.Transacao;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class MetaControllerTests : IClassFixture<MetaControllerTests.Factory>
{
    public class Factory : CustomWebApplicationFactory
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.UseSetting("LimitesUso:Metas", "2");
        }
    }

    private const string Rota = "/api/metas";
    private readonly Factory _factory;

    public MetaControllerTests(Factory factory) => _factory = factory;

    private async Task<HttpClient> CriarContaAsync() =>
        (await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.220")).Client;

    private static async Task<List<MetaDTO>> ListarAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<MetaDTO>>(Rota))!;

    private static async Task<MetaDTO> CriarAsync(HttpClient client, string nome = "Viagem", DateOnly? prazo = null)
    {
        var resposta = await client.PostAsJsonAsync(Rota, new MetaSalvarDTO { Nome = nome, Valor = 2000m, Prazo = prazo });
        resposta.StatusCode.Should().Be(HttpStatusCode.Created);
        return (await resposta.Content.ReadFromJsonAsync<MetaDTO>())!;
    }

    private static Task<HttpResponseMessage> MoverAsync(HttpClient client, int id, string acao, decimal valor) =>
        client.PatchAsJsonAsync($"{Rota}/{id}/{acao}", new MetaMovimentoDTO { Valor = valor });

    [Fact]
    public async Task SemToken_Retorna401() =>
        (await _factory.CreateClient().GetAsync(Rota)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

    [Fact]
    public async Task CriarAlterarEExcluir()
    {
        var client = await CriarContaAsync();
        var prazo = DateOnly.FromDateTime(DateTime.UtcNow).AddMonths(6);

        var meta = await CriarAsync(client, prazo: prazo);
        meta.Should().BeEquivalentTo(new { Nome = "Viagem", Valor = 2000m, Guardado = 0m, Prazo = new DateOnly(prazo.Year, prazo.Month, 1) });
        await MoverAsync(client, meta.Id, "guardar", 700m);

        var alterar = await client.PutAsJsonAsync($"{Rota}/{meta.Id}", new MetaSalvarDTO { Nome = "Férias", Valor = 3000m });
        alterar.StatusCode.Should().Be(HttpStatusCode.OK);
        (await ListarAsync(client)).Should().ContainSingle()
            .Which.Should().BeEquivalentTo(new MetaDTO { Id = meta.Id, Nome = "Férias", Valor = 3000m, Guardado = 700m });

        (await client.DeleteAsync($"{Rota}/{meta.Id}")).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await ListarAsync(client)).Should().BeEmpty();
        (await client.DeleteAsync($"{Rota}/{meta.Id}")).StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task GuardarERetirar_MudamOTotalSemCriarTransacao()
    {
        var client = await CriarContaAsync();
        var meta = await CriarAsync(client);

        var guardar = await MoverAsync(client, meta.Id, "guardar", 750.50m);
        guardar.StatusCode.Should().Be(HttpStatusCode.OK);
        (await guardar.Content.ReadFromJsonAsync<MetaDTO>())!.Guardado.Should().Be(750.50m);

        await MoverAsync(client, meta.Id, "retirar", 50.50m);
        (await ListarAsync(client)).Single().Guardado.Should().Be(700m);

        (await client.GetFromJsonAsync<List<TransacaoConsultarDTO>>("/api/transacoes")).Should().BeEmpty();
    }

    [Fact]
    public async Task RetirarDemais_OuPrazoNoPassado_Retorna400ENadaMuda()
    {
        var client = await CriarContaAsync();
        var meta = await CriarAsync(client);
        await MoverAsync(client, meta.Id, "guardar", 100m);

        var retirar = await MoverAsync(client, meta.Id, "retirar", 150m);
        retirar.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(retirar)).Should().Be("Não dá para retirar mais do que há guardado na meta.");

        var criar = await client.PostAsJsonAsync(Rota, new MetaSalvarDTO { Nome = "Carro", Valor = 10m, Prazo = new DateOnly(2020, 1, 1) });
        criar.StatusCode.Should().Be(HttpStatusCode.BadRequest);

        (await ListarAsync(client)).Should().ContainSingle().Which.Guardado.Should().Be(100m);
    }

    [Fact]
    public async Task NoLimite_RecusaAProxima_MasAindaDeixaGuardar()
    {
        var client = await CriarContaAsync();
        var primeira = await CriarAsync(client);
        await CriarAsync(client, "Carro");

        var resposta = await client.PostAsJsonAsync(Rota, new MetaSalvarDTO { Nome = "Casa", Valor = 10m });

        resposta.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("Você chegou ao limite de 2 metas. Exclua alguma para criar outra.");
        (await ListarAsync(client)).Should().HaveCount(2);
        (await MoverAsync(client, primeira.Id, "guardar", 10m)).StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
