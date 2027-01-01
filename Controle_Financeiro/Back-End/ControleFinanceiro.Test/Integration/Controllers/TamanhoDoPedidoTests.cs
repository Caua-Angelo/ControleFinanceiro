using System.Net;
using System.Net.Http.Json;
using System.Text;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Domain.Enums;
using FluentAssertions;

namespace ControleFinanceiro.Test.Integration.Controllers;

/// <summary>Usa o Kestrel de verdade: o servidor em memória dos outros testes ignora o tamanho máximo.</summary>
public class TamanhoDoPedidoTests
{
    private static CustomWebApplicationFactory ComKestrel()
    {
        var factory = new CustomWebApplicationFactory();
        factory.UseKestrel(0);
        factory.StartServer();
        return factory;
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task PedidoDe2MB_SemLogin_Retorna413_EAApiContinuaAtendendo(bool semInformarOTamanho)
    {
        await using var factory = ComKestrel();
        var client = factory.CreateClient();
        using var pedido = new HttpRequestMessage(HttpMethod.Post, "/api/auth/login")
        {
            Content = new StringContent($$"""{"email":"{{new string('a', 2 * 1024 * 1024)}}"}""", Encoding.UTF8, "application/json"),
        };
        pedido.Headers.TransferEncodingChunked = semInformarOTamanho;

        (await client.SendAsync(pedido)).StatusCode.Should().Be(HttpStatusCode.RequestEntityTooLarge);

        (await client.PostAsJsonAsync("/api/auth/login", new { email = "ninguem@teste.com", senha = "senha1234" }))
            .StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Importacao_De500LinhasComOsMaioresTextos_Cabe()
    {
        await using var factory = ComKestrel();
        var client = (await LimiteUsoHelper.CriarContaAsync(factory, "203.0.113.231")).Client;
        var categoria = await LimiteUsoHelper.CriarCategoriaAsync(factory, "Mercado");
        var linhas = Enumerable.Range(1, 500).Select(i => new LinhaImportarDTO
        {
            Identificador = i.ToString("x64"),
            // Cada "ã" vira 6 caracteres no JSON.
            Descricao = new string('ã', 100),
            Valor = 9_999_999.99m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = categoria,
            Data = new DateOnly(2026, 12, 9),
        });

        (await client.PostAsJsonAsync("/api/transacoes/importar", new TransacoesImportarDTO { Linhas = [.. linhas] }))
            .StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
