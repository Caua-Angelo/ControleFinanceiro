using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Domain.Enums;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class ImportarTransacoesTests : IClassFixture<ImportarTransacoesTests.Factory>
{
    public class Factory : CustomWebApplicationFactory
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.UseSetting("LimitesUso:Transacoes", "5");
        }
    }

    private const string Rota = "/api/transacoes/importar";
    private readonly Factory _factory;

    public ImportarTransacoesTests(Factory factory) => _factory = factory;

    private sealed record Conta(HttpClient Client, int CategoriaId);

    private async Task<Conta> CriarContaAsync()
    {
        var client = (await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.230")).Client;
        var categoria = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");
        return new Conta(client, categoria);
    }

    private static LinhaImportarDTO Linha(int numero, int categoriaId, string descricao = "Mercado Central") => new()
    {
        Identificador = numero.ToString("x64"),
        Descricao = descricao,
        Valor = 89.90m,
        Tipo = TipoTransacao.Despesa,
        CategoriaId = categoriaId,
        Data = new DateOnly(2026, 12, 9)
    };

    private static Task<HttpResponseMessage> ImportarAsync(HttpClient client, params LinhaImportarDTO[] linhas) =>
        client.PostAsJsonAsync(Rota, new TransacoesImportarDTO { Linhas = [.. linhas] });

    private static async Task DeveImportarAsync(HttpResponseMessage resposta, int importadas, int repetidas)
    {
        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        (await resposta.Content.ReadFromJsonAsync<TransacoesImportadasDTO>()).Should()
            .BeEquivalentTo(new TransacoesImportadasDTO { Importadas = importadas, Repetidas = repetidas });
    }

    private static async Task<List<TransacaoConsultarDTO>> ListarAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<TransacaoConsultarDTO>>("/api/transacoes"))!;

    [Fact]
    public async Task SemToken_Retorna401() =>
        (await ImportarAsync(_factory.CreateClient(), Linha(1, 1))).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

    [Fact]
    public async Task GravaAsLinhasComOCartao()
    {
        var conta = await CriarContaAsync();
        var cartao = (await (await conta.Client.PostAsJsonAsync("/api/Cartao", new CartaoIncluirDTO
        {
            Nome = "Nubank",
            Imagem = "cartao-roxo",
            DiaFechamento = 10,
            DiaVencimento = 17
        })).Content.ReadFromJsonAsync<CartaoConsultarDTO>())!;
        var noCartao = Linha(2, conta.CategoriaId, "Jantar");
        noCartao.CartaoId = cartao.Id;

        await DeveImportarAsync(await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId), noCartao), 2, 0);

        var transacoes = await ListarAsync(conta.Client);
        transacoes.Should().HaveCount(2);
        transacoes.Single(t => t.Descricao == "Mercado Central").Should().BeEquivalentTo(new
        {
            Valor = 89.90m,
            Tipo = TipoTransacao.Despesa,
            conta.CategoriaId,
            Data = new DateOnly(2026, 12, 9),
            CartaoId = (int?)null,
            IdentificadorImportacao = 1.ToString("x64")
        });
        transacoes.Single(t => t.Descricao == "Jantar").CartaoNome.Should().Be("Nubank");
    }

    [Fact]
    public async Task LinhaRepetida_EntraUmaVezSo_MesmoDepoisDeEditada()
    {
        var conta = await CriarContaAsync();
        await DeveImportarAsync(await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId), Linha(1, conta.CategoriaId)), 1, 1);
        var importada = (await ListarAsync(conta.Client)).Single();
        (await conta.Client.PutAsJsonAsync($"/api/transacoes/{importada.Id}", new TransacaoAtualizarDTO
        {
            Descricao = "Feira do mês",
            Valor = 90m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = conta.CategoriaId,
            Data = importada.Data
        })).StatusCode.Should().Be(HttpStatusCode.OK);

        await DeveImportarAsync(await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId), Linha(2, conta.CategoriaId, "Padaria")), 1, 1);

        (await ListarAsync(conta.Client)).Select(t => t.Descricao).Should().BeEquivalentTo("Feira do mês", "Padaria");
    }

    [Fact]
    public async Task DepoisDeExcluir_ALinhaPodeEntrarDeNovo()
    {
        var conta = await CriarContaAsync();
        await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId));
        await conta.Client.DeleteAsync($"/api/transacoes/{(await ListarAsync(conta.Client)).Single().Id}");

        await DeveImportarAsync(await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId)), 1, 0);
    }

    [Fact]
    public async Task AMesmaLinhaEmOutraConta_NaoContaComoRepetida()
    {
        var conta = await CriarContaAsync();
        var outra = await CriarContaAsync();
        await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId));

        await DeveImportarAsync(await ImportarAsync(outra.Client, Linha(1, outra.CategoriaId)), 1, 0);
    }

    [Fact]
    public async Task UmaLinhaRecusada_NaoGravaNenhumaEDizQualFoi()
    {
        var conta = await CriarContaAsync();

        var resposta = await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId), Linha(2, conta.CategoriaId, "Loja*SP"));

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("Linha \"Loja*SP\": Na descrição, use só letras, números e os sinais . , ( ) + -");
        (await ListarAsync(conta.Client)).Should().BeEmpty();
    }

    [Fact]
    public async Task LinhaComDataFutura_RecusaAImportacaoInteira()
    {
        var conta = await CriarContaAsync();
        var futura = Linha(3, conta.CategoriaId, "Padaria");
        futura.Data = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(1));

        var resposta = await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId), Linha(2, conta.CategoriaId), futura);

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("Linha \"Padaria\": A data da transação não pode ser futura.");
        (await ListarAsync(conta.Client)).Should().BeEmpty();
    }

    [Theory]
    [InlineData("")]
    [InlineData("123")]
    [InlineData("ABCDEF0000000000000000000000000000000000000000000000000000000000")]
    public async Task IdentificadorInvalido_Retorna400(string identificador)
    {
        var conta = await CriarContaAsync();
        var linha = Linha(1, conta.CategoriaId);
        linha.Identificador = identificador;

        (await ImportarAsync(conta.Client, linha)).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await ListarAsync(conta.Client)).Should().BeEmpty();
    }

    [Theory]
    [InlineData(0)]
    [InlineData(501)]
    public async Task QuantidadeForaDoPermitido_Retorna400(int quantidade)
    {
        var conta = await CriarContaAsync();
        var linhas = Enumerable.Range(1, quantidade).Select(i => Linha(i, conta.CategoriaId)).ToArray();

        var resposta = await ImportarAsync(conta.Client, linhas);

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("Escolha de 1 a 500 linhas para importar.");
    }

    [Fact]
    public async Task LimiteDaConta_ValeParaASomaENaoContaAsRepetidas()
    {
        var conta = await CriarContaAsync();
        var linhas = Enumerable.Range(1, 6).Select(i => Linha(i, conta.CategoriaId)).ToArray();
        await DeveImportarAsync(await ImportarAsync(conta.Client, linhas[..4]), 4, 0);

        var recusada = await ImportarAsync(conta.Client, linhas[4..]);

        recusada.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(recusada)).Should()
            .Be("Sua conta guarda até 5 transações e só tem espaço para mais 1. Escolha menos linhas.");
        (await ListarAsync(conta.Client)).Should().HaveCount(4);

        await DeveImportarAsync(await ImportarAsync(conta.Client, linhas[..5]), 1, 4);
    }

    [Fact]
    public async Task CategoriaComDonoOuCartaoDeOutraConta_RecusaAImportacaoInteira()
    {
        var conta = await CriarContaAsync();
        var outra = await CriarContaAsync();
        var cartaoAlheio = (await (await outra.Client.PostAsJsonAsync("/api/Cartao", new CartaoIncluirDTO
        {
            Nome = "Alheio",
            Imagem = "cartao-roxo",
            DiaFechamento = 10,
            DiaVencimento = 17
        })).Content.ReadFromJsonAsync<CartaoConsultarDTO>())!;
        var categoriaComDono = await LimiteUsoHelper.CriarCategoriaComDonoAsync(_factory);
        var comCartaoAlheio = Linha(2, conta.CategoriaId);
        comCartaoAlheio.CartaoId = cartaoAlheio.Id;

        (await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId), Linha(2, categoriaComDono))).StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await ImportarAsync(conta.Client, Linha(1, conta.CategoriaId), comCartaoAlheio)).StatusCode.Should().Be(HttpStatusCode.Conflict);

        (await ListarAsync(conta.Client)).Should().BeEmpty();
    }
}
