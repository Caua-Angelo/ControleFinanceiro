using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Domain.Enums;
using FluentAssertions;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

/// <summary>Excluir e trocar a categoria de várias transações num pedido só, todas ou nenhuma.</summary>
public class TransacoesEmLoteTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public TransacoesEmLoteTests(CustomWebApplicationFactory factory) => _factory = factory;

    private async Task<HttpClient> ContaAsync() =>
        (await LimiteUsoHelper.CriarContaAsync(_factory, $"198.51.100.{Random.Shared.Next(1, 250)}")).Client;

    private static async Task<TransacaoConsultarDTO> CriarAsync(HttpClient client, string descricao, int categoriaId, TipoTransacao tipo = TipoTransacao.Despesa)
    {
        var resposta = await client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = descricao,
            Valor = 50m,
            Tipo = tipo,
            CategoriaId = categoriaId,
            Data = new DateOnly(2026, 12, 9)
        });
        resposta.EnsureSuccessStatusCode();
        return (await resposta.Content.ReadFromJsonAsync<TransacaoConsultarDTO>())!;
    }

    private static async Task<List<TransacaoConsultarDTO>> ListarAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<TransacaoConsultarDTO>>("/api/transacoes"))!;

    private static Task<HttpResponseMessage> ExcluirAsync(HttpClient client, params int[] ids) =>
        client.PostAsJsonAsync("/api/transacoes/excluir", new TransacoesExcluirDTO { Ids = [.. ids] });

    private static Task<HttpResponseMessage> TrocarAsync(HttpClient client, int categoriaId, params int[] ids) =>
        client.PutAsJsonAsync("/api/transacoes/categoria", new TransacoesTrocarCategoriaDTO { Ids = [.. ids], CategoriaId = categoriaId });

    [Fact]
    public async Task SemToken_Retorna401()
    {
        (await ExcluirAsync(_factory.CreateClient(), 1)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await TrocarAsync(_factory.CreateClient(), 1, 1)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Excluir_TiraSoAsPedidas()
    {
        var conta = await ContaAsync();
        var mercado = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");
        var a = await CriarAsync(conta, "Feira", mercado);
        var b = await CriarAsync(conta, "Padaria", mercado);
        await CriarAsync(conta, "Açougue", mercado);

        (await ExcluirAsync(conta, a.Id, b.Id, a.Id)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await ListarAsync(conta)).Select(t => t.Descricao).Should().BeEquivalentTo("Açougue");
    }

    [Fact]
    public async Task Excluir_ComUmaDeOutraConta_RecusaENaoTiraNenhuma()
    {
        var conta = await ContaAsync();
        var outra = await ContaAsync();
        var mercado = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");
        var minha = await CriarAsync(conta, "Feira", mercado);
        var alheia = await CriarAsync(outra, "Feira da outra", mercado);

        (await ExcluirAsync(conta, minha.Id, alheia.Id)).StatusCode.Should().Be(HttpStatusCode.Forbidden);

        (await ListarAsync(conta)).Should().ContainSingle(t => t.Id == minha.Id);
        (await ListarAsync(outra)).Should().ContainSingle(t => t.Id == alheia.Id);
    }

    [Fact]
    public async Task Excluir_ComUmaQueNaoExisteMais_RecusaENaoTiraNenhuma()
    {
        var conta = await ContaAsync();
        var mercado = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");
        var minha = await CriarAsync(conta, "Feira", mercado);

        (await ExcluirAsync(conta, minha.Id, int.MaxValue)).StatusCode.Should().Be(HttpStatusCode.NotFound);

        (await ListarAsync(conta)).Should().ContainSingle();
    }

    [Theory]
    [InlineData(0)]
    [InlineData(501)]
    public async Task Excluir_ForaDe1A500_Recusa(int quantidade)
    {
        var conta = await ContaAsync();

        var resposta = await ExcluirAsync(conta, [.. Enumerable.Range(1, quantidade)]);

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("Escolha de 1 a 500 transações.");
    }

    [Fact]
    public async Task TrocarCategoria_MudaSoACategoria()
    {
        var conta = await ContaAsync();
        var mercado = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");
        var transporte = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Transporte");
        var a = await CriarAsync(conta, "Uber", mercado);
        var b = await CriarAsync(conta, "Ônibus", mercado);

        (await TrocarAsync(conta, transporte, a.Id, b.Id)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await ListarAsync(conta)).Should().AllSatisfy(t =>
        {
            t.CategoriaId.Should().Be(transporte);
            t.Valor.Should().Be(50m);
            t.Data.Should().Be(new DateOnly(2026, 12, 9));
        });
    }

    [Fact]
    public async Task TrocarCategoria_DeOutroTipo_RecusaENaoMudaNenhuma()
    {
        var conta = await ContaAsync();
        var mercado = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");
        var salario = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Salário", FinalidadeCategoria.Receita);
        var transporte = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Transporte");
        var despesa = await CriarAsync(conta, "Uber", mercado);
        var receita = await CriarAsync(conta, "Pagamento", salario, TipoTransacao.Receita);

        var resposta = await TrocarAsync(conta, transporte, despesa.Id, receita.Id);

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ListarAsync(conta)).Single(t => t.Id == despesa.Id).CategoriaId.Should().Be(mercado);
    }

    [Fact]
    public async Task TrocarCategoria_ComUmaDeOutraConta_Recusa()
    {
        var conta = await ContaAsync();
        var outra = await ContaAsync();
        var mercado = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");
        var transporte = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Transporte");
        var minha = await CriarAsync(conta, "Uber", mercado);
        var alheia = await CriarAsync(outra, "Táxi", mercado);

        (await TrocarAsync(conta, transporte, minha.Id, alheia.Id)).StatusCode.Should().Be(HttpStatusCode.Forbidden);

        (await ListarAsync(outra)).Single().CategoriaId.Should().Be(mercado);
        (await ListarAsync(conta)).Single().CategoriaId.Should().Be(mercado);
    }
}
