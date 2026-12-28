
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.DTO.CompraParcelada;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class CartaoControllerTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;
    private readonly CustomWebApplicationFactory _factory;

    public CartaoControllerTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    private async Task AutorizarClienteAsync()
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();

        var email = $"cartao_{Guid.NewGuid():N}@teste.com";
        const string senha = "senha123";

        db.Usuario.Add(new Usuario(
            "Usuario Teste",
            new DateOnly(2000, 1, 1),
            email,
            BCrypt.Net.BCrypt.HashPassword(senha)
        ));

        await db.SaveChangesAsync();

        var token = await AuthHelper.ObterTokenAsync(_client, email, senha);

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);
    }

    private static CartaoIncluirDTO CriarCartaoDTO() => new()
    {
        Nome = "Nubank",
        Imagem = "cartao-roxo",
        DiaFechamento = 10,
        DiaVencimento = 17
    };

    [Fact]
    public async Task Get_SemToken_DeveRetornar401()
    {
        var response = await _client.GetAsync("/api/Cartao");

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Post_CriarCartao_DeveRetornar201()
    {
        await AutorizarClienteAsync();

        var response = await _client.PostAsJsonAsync(
            "/api/Cartao",
            CriarCartaoDTO());

        response.StatusCode.Should().Be(HttpStatusCode.Created);

        var body = await response.Content
            .ReadFromJsonAsync<CartaoConsultarDTO>();

        body.Should().NotBeNull();
        body!.Nome.Should().Be("Nubank");
        body.Imagem.Should().Be("cartao-roxo");
        body.DiaFechamento.Should().Be(10);
        body.DiaVencimento.Should().Be(17);
    }

    [Fact]
    public async Task Get_ListarCartoes_DeveRetornar200()
    {
        await AutorizarClienteAsync();

        var response = await _client.GetAsync("/api/Cartao");

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var body = await response.Content
            .ReadFromJsonAsync<IEnumerable<CartaoConsultarDTO>>();

        body.Should().NotBeNull();
    }

    [Fact]
    public async Task GetById_CartaoExistente_DeveRetornar200()
    {
        await AutorizarClienteAsync();

        var criar = await _client.PostAsJsonAsync(
            "/api/Cartao",
            CriarCartaoDTO());

        var criado = await criar.Content
            .ReadFromJsonAsync<CartaoConsultarDTO>();

        var response = await _client.GetAsync(
            $"/api/Cartao/{criado!.Id}");

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var body = await response.Content
            .ReadFromJsonAsync<CartaoConsultarDTO>();

        body.Should().NotBeNull();
        body!.Id.Should().Be(criado.Id);
    }

    [Fact]
    public async Task Put_AtualizarCartao_DeveRetornar200()
    {
        await AutorizarClienteAsync();

        var criar = await _client.PostAsJsonAsync(
            "/api/Cartao",
            CriarCartaoDTO());

        var criado = await criar.Content
            .ReadFromJsonAsync<CartaoConsultarDTO>();

        var dto = new CartaoAlterarDTO
        {
            Nome = "Inter",
            Imagem = "cartao-laranja",
            DiaFechamento = 12,
            DiaVencimento = 19
        };

        var response = await _client.PutAsJsonAsync(
            $"/api/Cartao/{criado!.Id}",
            dto);

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var body = await response.Content
            .ReadFromJsonAsync<CartaoConsultarDTO>();

        body.Should().NotBeNull();
        body!.Nome.Should().Be("Inter");
        body.Imagem.Should().Be("cartao-laranja");
        body.DiaFechamento.Should().Be(12);
        body.DiaVencimento.Should().Be(19);
    }

    [Fact]
    public async Task Limite_OpcionalAoCriar_MudaAoEditar_ESaiQuandoVemVazio()
    {
        await AutorizarClienteAsync();
        var semLimite = await (await _client.PostAsJsonAsync("/api/Cartao", CriarCartaoDTO())).Content.ReadFromJsonAsync<CartaoConsultarDTO>();
        semLimite!.Limite.Should().BeNull();

        var dto = CriarCartaoDTO();
        dto.Limite = 5000.004m;
        var criado = await (await _client.PostAsJsonAsync("/api/Cartao", dto)).Content.ReadFromJsonAsync<CartaoConsultarDTO>();
        criado!.Limite.Should().Be(5000m);

        var alterar = new CartaoAlterarDTO { Nome = "Nubank", Imagem = "cartao-roxo", DiaFechamento = 10, DiaVencimento = 17, Limite = 8000m };
        (await (await _client.PutAsJsonAsync($"/api/Cartao/{criado.Id}", alterar)).Content.ReadFromJsonAsync<CartaoConsultarDTO>())!.Limite.Should().Be(8000m);

        alterar.Limite = null;
        (await _client.PutAsJsonAsync($"/api/Cartao/{criado.Id}", alterar)).StatusCode.Should().Be(HttpStatusCode.OK);
        (await _client.GetFromJsonAsync<CartaoConsultarDTO>($"/api/Cartao/{criado.Id}"))!.Limite.Should().BeNull();
    }

    [Fact]
    public async Task Limite_ZeroOuNegativo_DeveRetornar400()
    {
        await AutorizarClienteAsync();
        var dto = CriarCartaoDTO();
        dto.Limite = 0m;

        var response = await _client.PostAsJsonAsync("/api/Cartao", dto);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(response)).Should().Be("O limite do cartão deve ser maior que zero.");
    }

    [Fact]
    public async Task Delete_CartaoExistente_DeveRetornar204()
    {
        await AutorizarClienteAsync();

        var criar = await _client.PostAsJsonAsync(
            "/api/Cartao",
            CriarCartaoDTO());

        var criado = await criar.Content
            .ReadFromJsonAsync<CartaoConsultarDTO>();

        var response = await _client.DeleteAsync(
            $"/api/Cartao/{criado!.Id}");

        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Delete_CartaoComCompra_DeveRetornar409EExplicar(bool parcelada)
    {
        var conta = await LimiteUsoHelper.CriarContaAsync(_factory, parcelada ? "203.0.113.151" : "203.0.113.150");
        var categoria = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");
        var criar = await conta.Client.PostAsJsonAsync("/api/Cartao", CriarCartaoDTO());
        var cartao = (await criar.Content.ReadFromJsonAsync<CartaoConsultarDTO>())!.Id;

        var compra = parcelada
            ? await conta.Client.PostAsJsonAsync("/api/CompraParcelada", new CompraParceladaCriarDTO
            {
                Descricao = "Notebook",
                ValorTotal = 300m,
                QuantidadeParcelas = 3,
                DataCompra = new DateOnly(2026, 1, 1),
                CartaoId = cartao,
                CategoriaId = categoria
            })
            : await conta.Client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
            {
                Descricao = "Feira",
                Valor = 10m,
                Tipo = TipoTransacao.Despesa,
                CategoriaId = categoria,
                CartaoId = cartao,
                Data = new DateOnly(2026, 1, 1)
            });
        compra.StatusCode.Should().Be(HttpStatusCode.Created);

        var response = await conta.Client.DeleteAsync($"/api/Cartao/{cartao}");

        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(response)).Should().Be("Este cartão tem compras e não pode ser excluído.");
        (await conta.Client.GetAsync($"/api/Cartao/{cartao}")).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task GetById_CartaoInexistente_DeveRetornar404()
    {
        await AutorizarClienteAsync();

        var response = await _client.GetAsync("/api/Cartao/99999");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Put_CartaoInexistente_DeveRetornar404()
    {
        await AutorizarClienteAsync();

        var dto = new CartaoAlterarDTO
        {
            Nome = "Inter",
            Imagem = "cartao-laranja",
            DiaFechamento = 12,
            DiaVencimento = 19
        };

        var response = await _client.PutAsJsonAsync(
            "/api/Cartao/99999",
            dto);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Delete_CartaoInexistente_DeveRetornar404()
    {
        await AutorizarClienteAsync();

        var response = await _client.DeleteAsync("/api/Cartao/99999");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Post_CriarCartao_ComNomeInvalido_DeveRetornar400()
    {
        await AutorizarClienteAsync();

        var dto = new CartaoIncluirDTO
        {
            Nome = "",
            Imagem = "cartao-roxo",
            DiaFechamento = 10,
            DiaVencimento = 17
        };

        var response = await _client.PostAsJsonAsync(
            "/api/Cartao",
            dto);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }
}
