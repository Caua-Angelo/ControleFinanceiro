using System.Net;
using System.Net.Http.Json;
using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.DTO.PagamentoFatura;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class PagamentoFaturaControllerTests : IClassFixture<PagamentoFaturaControllerTests.Factory>
{
    public class Factory : CustomWebApplicationFactory
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.UseSetting("LimitesUso:PagamentosFatura", "3");
        }
    }

    private const string Rota = "/api/pagamentos-fatura";
    private static readonly DateOnly Hoje = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(-3));
    private readonly Factory _factory;

    public PagamentoFaturaControllerTests(Factory factory) => _factory = factory;

    private async Task<(HttpClient Client, int Cartao)> ContaComCartaoAsync(string ip = "203.0.113.230")
    {
        var client = (await LimiteUsoHelper.CriarContaAsync(_factory, ip)).Client;
        var criar = await client.PostAsJsonAsync("/api/Cartao", new CartaoIncluirDTO { Nome = "Nubank", Imagem = "cartao-roxo", DiaFechamento = 3, DiaVencimento = 10 });
        return (client, (await criar.Content.ReadFromJsonAsync<CartaoConsultarDTO>())!.Id);
    }

    private static PagamentoFaturaIncluirDTO Pagamento(int cartao, decimal valor = 1500m, DateOnly? data = null, DateOnly? mes = null) => new()
    {
        CartaoId = cartao,
        Mes = mes ?? Hoje.AddMonths(1),
        Valor = valor,
        Data = data ?? Hoje
    };

    private static async Task<List<PagamentoFaturaDTO>> ListarAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<PagamentoFaturaDTO>>(Rota))!;

    [Fact]
    public async Task SemLogin_Retorna401()
    {
        (await _factory.CreateClient().GetAsync(Rota)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Registrar_FaturaDoMesQueVem_GuardaOMesDaFatura_EListaSoDaConta()
    {
        var (client, cartao) = await ContaComCartaoAsync();
        var (outra, cartaoDaOutra) = await ContaComCartaoAsync();
        (await outra.PostAsJsonAsync(Rota, Pagamento(cartaoDaOutra))).StatusCode.Should().Be(HttpStatusCode.Created);

        var resposta = await client.PostAsJsonAsync(Rota, Pagamento(cartao, 500.004m));

        resposta.StatusCode.Should().Be(HttpStatusCode.Created);
        var criado = (await resposta.Content.ReadFromJsonAsync<PagamentoFaturaDTO>())!;
        var proximo = Hoje.AddMonths(1);
        criado.Mes.Should().Be(new DateOnly(proximo.Year, proximo.Month, 1));
        criado.Valor.Should().Be(500m);
        criado.Data.Should().Be(Hoje);
        (await ListarAsync(client)).Should().ContainSingle().Which.Id.Should().Be(criado.Id);
    }

    [Theory]
    [InlineData(0, 0, "O valor pago deve ser maior que zero.")]
    [InlineData(10, 1, "A data do pagamento não pode ser depois de hoje.")]
    public async Task Registrar_ValorOuDataInvalidos_Retorna400SemGravar(decimal valor, int diasDepoisDeHoje, string mensagem)
    {
        var (client, cartao) = await ContaComCartaoAsync();

        var resposta = await client.PostAsJsonAsync(Rota, Pagamento(cartao, valor, Hoje.AddDays(diasDepoisDeHoje)));

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be(mensagem);
        (await ListarAsync(client)).Should().BeEmpty();
    }

    [Fact]
    public async Task Registrar_MesLongeDemais_Retorna400()
    {
        var (client, cartao) = await ContaComCartaoAsync();

        var resposta = await client.PostAsJsonAsync(Rota, Pagamento(cartao, mes: Hoje.AddYears(7)));

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("Informe um mês de fatura válido.");
    }

    [Fact]
    public async Task Registrar_NoCartaoDeOutraConta_RecusaSemGravar()
    {
        var (client, _) = await ContaComCartaoAsync();
        var (outra, cartaoDaOutra) = await ContaComCartaoAsync();

        var resposta = await client.PostAsJsonAsync(Rota, Pagamento(cartaoDaOutra));

        resposta.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("Este cartão não existe mais. Atualize a página.");
        (await ListarAsync(outra)).Should().BeEmpty();
    }

    [Fact]
    public async Task Excluir_DaPropriaConta_Some_EDeOutraConta_Retorna404()
    {
        var (client, cartao) = await ContaComCartaoAsync();
        var (outra, _) = await ContaComCartaoAsync();
        var criado = (await (await client.PostAsJsonAsync(Rota, Pagamento(cartao))).Content.ReadFromJsonAsync<PagamentoFaturaDTO>())!;

        (await outra.DeleteAsync($"{Rota}/{criado.Id}")).StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await ListarAsync(client)).Should().ContainSingle();

        (await client.DeleteAsync($"{Rota}/{criado.Id}")).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await ListarAsync(client)).Should().BeEmpty();
        (await client.DeleteAsync($"{Rota}/{criado.Id}")).StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task NoLimite_RecusaOProximo()
    {
        var (client, cartao) = await ContaComCartaoAsync();
        for (var i = 0; i < 3; i++)
            (await client.PostAsJsonAsync(Rota, Pagamento(cartao, 10m))).StatusCode.Should().Be(HttpStatusCode.Created);

        var resposta = await client.PostAsJsonAsync(Rota, Pagamento(cartao, 10m));

        resposta.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("Você chegou ao limite de 3 pagamentos de fatura. Exclua algum para criar outro.");
        (await ListarAsync(client)).Should().HaveCount(3);
    }

    [Fact]
    public async Task ExcluirOCartao_LevaOsPagamentosDele()
    {
        var (client, cartao) = await ContaComCartaoAsync();
        (await client.PostAsJsonAsync(Rota, Pagamento(cartao))).StatusCode.Should().Be(HttpStatusCode.Created);

        (await client.DeleteAsync($"/api/Cartao/{cartao}")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await ListarAsync(client)).Should().BeEmpty();
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
        (await db.PagamentoFatura.CountAsync(p => p.CartaoId == cartao)).Should().Be(0);
    }
}
