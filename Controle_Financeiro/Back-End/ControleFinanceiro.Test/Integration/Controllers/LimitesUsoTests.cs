using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Application.DTO.CompraParcelada;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Integration.Controllers;

/// <summary>Velocidade máxima por conta, com os valores reais.</summary>
public class LimitesUsoTests : IClassFixture<LimitesUsoTests.Factory>
{
    public class Factory : CustomWebApplicationFactory
    {
        protected override bool UsarLimitesReais => true;
    }

    private const string MuitasAcoes = "Muitas ações em pouco tempo. Aguarde um minuto e tente de novo.";

    private readonly Factory _factory;

    public LimitesUsoTests(Factory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Gravacoes_A61NoMesmoMinuto_Retorna429SemGravarEAsConsultasContinuam()
    {
        var conta = await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.101");

        for (var i = 0; i < 60; i++)
            (await LimiteUsoHelper.CriarCategoriaAsync(conta.Client, $"Categoria {i}")).StatusCode.Should().Be(HttpStatusCode.Created);

        var recusada = await LimiteUsoHelper.CriarCategoriaAsync(conta.Client, "Categoria demais");

        recusada.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await LimiteUsoHelper.MensagemAsync(recusada)).Should().Be(MuitasAcoes);
        recusada.Headers.RetryAfter!.Delta.Should().BePositive().And.BeLessThanOrEqualTo(TimeSpan.FromMinutes(1));

        var categorias = await conta.Client.GetFromJsonAsync<List<CategoriaConsultarDTO>>("/api/categorias");
        categorias.Should().HaveCount(60);
    }

    [Fact]
    public async Task Requisicoes_A201NoMesmoMinuto_Retorna429SoParaAPropriaConta()
    {
        const string ip = "203.0.113.102";
        var conta = await LimiteUsoHelper.CriarContaAsync(_factory, ip);
        var vizinha = await LimiteUsoHelper.CriarContaAsync(_factory, ip);

        for (var i = 0; i < 200; i++)
            (await conta.Client.GetAsync("/api/Cartao")).StatusCode.Should().Be(HttpStatusCode.OK);

        var recusada = await conta.Client.GetAsync("/api/Cartao");
        recusada.StatusCode.Should().Be(HttpStatusCode.TooManyRequests);
        (await LimiteUsoHelper.MensagemAsync(recusada)).Should().Be(MuitasAcoes);

        (await vizinha.Client.GetAsync("/api/Cartao")).StatusCode.Should().Be(HttpStatusCode.OK, "a contagem é por conta, não por IP");

        var emOutraRede = LimiteUsoHelper.Cliente(_factory, "203.0.113.103", conta.Token);
        (await emOutraRede.GetAsync("/api/Cartao")).StatusCode.Should().Be(HttpStatusCode.TooManyRequests, "trocar de rede não zera a contagem");
    }

    [Fact]
    public void RotasComLogin_NenhumaDesligaOLimite()
    {
        var rotas = _factory.Services.GetRequiredService<EndpointDataSource>().Endpoints
            .Where(e => e.Metadata.GetMetadata<IAuthorizeData>() is not null)
            .ToList();

        rotas.Should().HaveCountGreaterThan(20);
        rotas.Where(e => e.Metadata.GetMetadata<DisableRateLimitingAttribute>() is not null).Should().BeEmpty();
    }
}

/// <summary>Quantidade máxima por conta, com limites baixos.</summary>
public class LimitesQuantidadeTests : IClassFixture<LimitesQuantidadeTests.Factory>
{
    public class Factory : CustomWebApplicationFactory
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            foreach (var limite in new[] { "Transacoes", "ComprasParceladas", "Categorias", "Cartoes" })
                builder.UseSetting($"LimitesUso:{limite}", "2");
        }
    }

    private readonly Factory _factory;

    public LimitesQuantidadeTests(Factory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task Categorias_NoLimite_RecusaMasEditaExcluiELiberaEspaco()
    {
        var conta = await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.110");
        await CriarCategoriaGlobalAsync();
        var primeira = await LerIdAsync(await LimiteUsoHelper.CriarCategoriaAsync(conta.Client, "Mercado"));
        await LerIdAsync(await LimiteUsoHelper.CriarCategoriaAsync(conta.Client, "Lazer"));

        await DeveRecusarAsync(await LimiteUsoHelper.CriarCategoriaAsync(conta.Client, "Farmácia"),
            "Você chegou ao limite de 2 categorias. Exclua alguma para criar outra.");

        (await conta.Client.PutAsJsonAsync($"/api/categorias/{primeira}", new CategoriaAlterarDTO
        {
            Descricao = "Feira",
            Finalidade = FinalidadeCategoria.Despesa
        })).StatusCode.Should().Be(HttpStatusCode.OK);

        var outra = await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.111");
        (await LimiteUsoHelper.CriarCategoriaAsync(outra.Client, "Mercado")).StatusCode.Should().Be(HttpStatusCode.Created);

        (await conta.Client.DeleteAsync($"/api/categorias/{primeira}")).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await LimiteUsoHelper.CriarCategoriaAsync(conta.Client, "Farmácia")).StatusCode.Should().Be(HttpStatusCode.Created);
    }

    [Fact]
    public async Task CartoesTransacoesECompras_NoLimite_Retornam409ENaoGravam()
    {
        var conta = await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.112");
        var categoria = await LerIdAsync(await LimiteUsoHelper.CriarCategoriaAsync(conta.Client, "Mercado"));

        Task<HttpResponseMessage> Cartao() => conta.Client.PostAsJsonAsync("/api/Cartao", new CartaoIncluirDTO
        {
            Nome = "Nubank",
            Imagem = "nubank.png",
            DiaFechamento = 10,
            DiaVencimento = 17
        });
        var cartao = await LerIdAsync(await Cartao());
        await LerIdAsync(await Cartao());
        await DeveRecusarAsync(await Cartao(), "Você chegou ao limite de 2 cartões. Exclua algum para criar outro.");

        Task<HttpResponseMessage> Transacao() => conta.Client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "Feira",
            Valor = 10m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = categoria,
            Data = new DateOnly(2026, 1, 1)
        });
        await LerIdAsync(await Transacao());
        await LerIdAsync(await Transacao());
        await DeveRecusarAsync(await Transacao(), "Você chegou ao limite de 2 transações. Exclua alguma para criar outra.");

        Task<HttpResponseMessage> Compra() => conta.Client.PostAsJsonAsync("/api/CompraParcelada", new CompraParceladaCriarDTO
        {
            Descricao = "Notebook",
            ValorTotal = 300m,
            QuantidadeParcelas = 3,
            DataCompra = new DateOnly(2026, 1, 1),
            CartaoId = cartao,
            CategoriaId = categoria
        });
        await LerIdAsync(await Compra());
        await LerIdAsync(await Compra());
        await DeveRecusarAsync(await Compra(), "Você chegou ao limite de 2 compras parceladas. Exclua alguma para criar outra.");

        (await conta.Client.GetFromJsonAsync<List<CartaoConsultarDTO>>("/api/Cartao")).Should().HaveCount(2);
        (await conta.Client.GetFromJsonAsync<List<TransacaoConsultarDTO>>("/api/transacoes")).Should().HaveCount(2);
        (await conta.Client.GetFromJsonAsync<List<CompraParceladaResponseDTO>>("/api/CompraParcelada")).Should().HaveCount(2);
    }

    private async Task CriarCategoriaGlobalAsync()
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
        db.Categoria.Add(new Categoria("Categoria global", FinalidadeCategoria.Despesa));
        await db.SaveChangesAsync();
    }

    private static async Task<int> LerIdAsync(HttpResponseMessage response)
    {
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var corpo = await response.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        return corpo.GetProperty("id").GetInt32();
    }

    private static async Task DeveRecusarAsync(HttpResponseMessage response, string mensagem)
    {
        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(response)).Should().Be(mensagem);
    }
}

internal sealed record ContaDeTeste(HttpClient Client, string Token);

internal static class LimiteUsoHelper
{
    public static async Task<ContaDeTeste> CriarContaAsync(CustomWebApplicationFactory factory, string ip)
    {
        const string senha = "senha123";
        var email = $"limite_{Guid.NewGuid():N}@teste.com";
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
            db.Usuario.Add(new Usuario("Conta Teste", new DateOnly(2000, 1, 1), email, BCrypt.Net.BCrypt.HashPassword(senha)));
            await db.SaveChangesAsync();
        }

        var token = await AuthHelper.ObterTokenAsync(Cliente(factory, ip), email, senha);
        return new ContaDeTeste(Cliente(factory, ip, token), token);
    }

    public static HttpClient Cliente(CustomWebApplicationFactory factory, string ip, string? token = null)
    {
        var client = factory.CreateClient();
        client.DefaultRequestHeaders.Add("CF-Connecting-IP", ip);
        if (token is not null)
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }

    public static Task<HttpResponseMessage> CriarCategoriaAsync(HttpClient client, string descricao) =>
        client.PostAsJsonAsync("/api/categorias", new CategoriaIncluirDTO
        {
            Descricao = descricao,
            Finalidade = FinalidadeCategoria.Despesa
        });

    public static async Task<string> MensagemAsync(HttpResponseMessage response) =>
        (await response.Content.ReadFromJsonAsync<Dictionary<string, string>>())!["mensagem"];
}
