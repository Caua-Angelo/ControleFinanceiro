using System.Net;
using System.Net.Http.Json;
using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Domain.Enums;
using FluentAssertions;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class CategoriaControllerTests : IClassFixture<CustomWebApplicationFactory>
{
    private const string Rota = "/api/categorias";

    private readonly CustomWebApplicationFactory _factory;

    public CategoriaControllerTests(CustomWebApplicationFactory factory) => _factory = factory;

    private async Task<HttpClient> CriarContaAsync() =>
        (await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.230")).Client;

    [Fact]
    public async Task SemToken_Retorna401() =>
        (await _factory.CreateClient().GetAsync(Rota)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

    [Fact]
    public async Task Listar_OrdemAlfabeticaPorTipo_ComOutrosNoFim()
    {
        using var factory = new CustomWebApplicationFactory();
        foreach (var descricao in new[] { "Outros", "Viagens", "Saúde", "Roupas e acessórios", "Educação", "Empréstimos e dívidas", "Pets" })
            await LimiteUsoHelper.CriarCategoriaAsync(factory, descricao);
        foreach (var descricao in new[] { "Outros investimentos", "Previdência", "Ações e fundos" })
            await LimiteUsoHelper.CriarCategoriaAsync(factory, descricao, FinalidadeCategoria.Investimento);
        foreach (var descricao in new[] { "Outras receitas", "Vendas", "Benefícios" })
            await LimiteUsoHelper.CriarCategoriaAsync(factory, descricao, FinalidadeCategoria.Receita);
        var client = (await LimiteUsoHelper.CriarContaAsync(factory, "203.0.113.231")).Client;

        var lista = await client.GetFromJsonAsync<List<CategoriaConsultarDTO>>(Rota);

        lista!.Select(c => c.Descricao).Should().Equal(
            "Educação", "Empréstimos e dívidas", "Pets", "Roupas e acessórios", "Saúde", "Viagens", "Outros",
            "Benefícios", "Vendas", "Outras receitas",
            "Ações e fundos", "Previdência", "Outros investimentos");
    }

    [Theory]
    [InlineData("POST", false)]
    [InlineData("PUT", true)]
    [InlineData("DELETE", true)]
    public async Task CriarAlterarOuExcluir_Retorna405ENadaMuda(string metodo, bool comId)
    {
        var client = await CriarContaAsync();
        var id = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");
        var antes = await client.GetFromJsonAsync<List<CategoriaConsultarDTO>>(Rota);

        var resposta = await client.SendAsync(new HttpRequestMessage(new HttpMethod(metodo), comId ? $"{Rota}/{id}" : Rota)
        {
            Content = JsonContent.Create(new { Descricao = "Minha categoria", Finalidade = 1 })
        });

        resposta.StatusCode.Should().Be(HttpStatusCode.MethodNotAllowed);
        (await client.GetFromJsonAsync<List<CategoriaConsultarDTO>>(Rota)).Should().BeEquivalentTo(antes);
    }

    [Fact]
    public async Task Consultar_Inexistente_Retorna404() =>
        (await (await CriarContaAsync()).GetAsync($"{Rota}/99999")).StatusCode.Should().Be(HttpStatusCode.NotFound);
}
