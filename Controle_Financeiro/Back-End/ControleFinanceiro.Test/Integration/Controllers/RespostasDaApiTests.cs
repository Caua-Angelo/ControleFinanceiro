using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Domain.Enums;
using FluentAssertions;
using System.Net.Http.Json;
using System.Text.Json.Nodes;

namespace ControleFinanceiro.Test.Integration.Controllers;

/// <summary>
/// Compara o JSON inteiro de cada resposta, para um campo esquecido no mapeamento não passar despercebido.
/// </summary>
public class RespostasDaApiTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public RespostasDaApiTests(CustomWebApplicationFactory factory) => _factory = factory;

    private async Task<HttpClient> CriarContaAsync() =>
        (await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.240")).Client;

    private static async Task<JsonNode> LerAsync(HttpResponseMessage resposta)
    {
        resposta.EnsureSuccessStatusCode();
        return JsonNode.Parse(await resposta.Content.ReadAsStringAsync())!;
    }

    private static async Task<JsonNode> ConsultarAsync(HttpClient client, string rota) =>
        await LerAsync(await client.GetAsync(rota));

    private static void DeveSer(JsonNode resposta, string esperado) =>
        JsonNode.DeepEquals(resposta, JsonNode.Parse(esperado)).Should().BeTrue("a resposta foi {0}", resposta.ToJsonString());

    private static async Task<int> CriarCategoriaAsync(HttpClient client) =>
        (int)(await LerAsync(await LimiteUsoHelper.CriarCategoriaAsync(client, "Mercado")))["id"]!;

    private static async Task<JsonNode> CriarCartaoAsync(HttpClient client) =>
        await LerAsync(await client.PostAsJsonAsync("/api/Cartao", new CartaoIncluirDTO
        {
            Nome = "Nubank",
            Imagem = "cartao-roxo",
            DiaFechamento = 10,
            DiaVencimento = 17
        }));

    [Fact]
    public async Task Categoria()
    {
        var client = await CriarContaAsync();
        var id = await CriarCategoriaAsync(client);
        var esperada = $$"""{"id":{{id}},"descricao":"Mercado","finalidade":1}""";

        DeveSer(await ConsultarAsync(client, $"/api/categorias/{id}"), esperada);
        DeveSer((await ConsultarAsync(client, "/api/categorias")).AsArray().Single(c => (int)c!["id"]! == id)!, esperada);
        DeveSer(
            await LerAsync(await client.PutAsJsonAsync($"/api/categorias/{id}", new CategoriaAlterarDTO { Descricao = "Feira", Finalidade = FinalidadeCategoria.Receita })),
            $$"""{"id":{{id}},"descricao":"Feira","finalidade":2}""");
    }

    [Fact]
    public async Task Cartao()
    {
        var client = await CriarContaAsync();
        var criado = await CriarCartaoAsync(client);
        var id = (int)criado["id"]!;
        var esperado = $$"""{"id":{{id}},"nome":"Nubank","imagem":"cartao-roxo","diaFechamento":10,"diaVencimento":17}""";

        DeveSer(criado, esperado);
        DeveSer(await ConsultarAsync(client, $"/api/Cartao/{id}"), esperado);
        DeveSer(await ConsultarAsync(client, "/api/Cartao"), $"[{esperado}]");
        DeveSer(
            await LerAsync(await client.PutAsJsonAsync($"/api/Cartao/{id}", new CartaoAlterarDTO { Nome = "Amazon", Imagem = "cartao-azul", DiaFechamento = 3, DiaVencimento = 15 })),
            $$"""{"id":{{id}},"nome":"Amazon","imagem":"cartao-azul","diaFechamento":3,"diaVencimento":15}""");
    }

    [Fact]
    public async Task Transacao_NoCartao()
    {
        var client = await CriarContaAsync();
        var categoria = await CriarCategoriaAsync(client);
        var cartao = (int)(await CriarCartaoAsync(client))["id"]!;
        var usuario = (int)(await ConsultarAsync(client, "/api/usuarios/me"))["id"]!;

        var criada = await LerAsync(await client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "Jantar",
            Valor = 60.5m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = categoria,
            Data = new DateOnly(2026, 12, 9),
            CartaoId = cartao
        }));

        var id = (int)criada["id"]!;
        string Esperada(string usuarioNome) => $$"""
            {"id":{{id}},"descricao":"Jantar","valor":60.5,"tipo":2,"usuarioId":{{usuario}},"usuarioNome":{{usuarioNome}},
            "categoriaId":{{categoria}},"categoriaDescricao":"Mercado","finalidadeCategoria":1,"data":"2026-12-09",
            "cartaoId":{{cartao}},"cartaoNome":"Nubank","recorrenciaId":null,"identificadorImportacao":null}
            """;
        DeveSer(criada, Esperada("\"Conta Teste\""));
        DeveSer(await ConsultarAsync(client, $"/api/transacoes/{id}"), Esperada("\"Conta Teste\""));
        // A lista não carrega o usuário.
        DeveSer(await ConsultarAsync(client, "/api/transacoes"), $"[{Esperada("null")}]");
    }

    [Fact]
    public async Task Transacao_SemCartaoVindaDoExtrato()
    {
        var client = await CriarContaAsync();
        var categoria = await CriarCategoriaAsync(client);
        var usuario = (int)(await ConsultarAsync(client, "/api/usuarios/me"))["id"]!;
        var identificador = new string('a', 64);
        await client.PostAsJsonAsync("/api/transacoes/importar", new TransacoesImportarDTO
        {
            Linhas = [new() { Identificador = identificador, Descricao = "Feira", Valor = 10m, Tipo = TipoTransacao.Despesa, CategoriaId = categoria, Data = new DateOnly(2026, 12, 9) }]
        });
        var id = (int)(await ConsultarAsync(client, "/api/transacoes"))[0]!["id"]!;

        var alterada = await LerAsync(await client.PutAsJsonAsync($"/api/transacoes/{id}", new TransacaoAtualizarDTO
        {
            Descricao = "Padaria",
            Valor = 12m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = categoria,
            Data = new DateOnly(2026, 12, 8)
        }));

        DeveSer(alterada, $$"""
            {"id":{{id}},"descricao":"Padaria","valor":12,"tipo":2,"usuarioId":{{usuario}},"usuarioNome":"Conta Teste",
            "categoriaId":{{categoria}},"categoriaDescricao":"Mercado","finalidadeCategoria":1,"data":"2026-12-08",
            "cartaoId":null,"cartaoNome":null,"recorrenciaId":null,"identificadorImportacao":"{{identificador}}"}
            """);
    }

    [Fact]
    public async Task Transacao_DeRecorrencia_TrazORecorrenciaId()
    {
        var client = await CriarContaAsync();
        var categoria = await CriarCategoriaAsync(client);
        var recorrencia = await LerAsync(await client.PostAsJsonAsync("/api/recorrencias", new Application.DTO.Recorrencia.RecorrenciaCriarDTO
        {
            Descricao = "Aluguel",
            Valor = 1800m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = categoria,
            Data = DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-2))
        }));

        var transacao = (await ConsultarAsync(client, "/api/transacoes")).AsArray().Should().ContainSingle().Subject!;

        ((int)transacao["recorrenciaId"]!).Should().Be((int)recorrencia["id"]!);
    }

    [Fact]
    public async Task Usuario()
    {
        var client = await CriarContaAsync();
        var usuario = await ConsultarAsync(client, "/api/usuarios/me");
        string Esperado(string nome) => $$"""
            {"id":{{usuario["id"]}},"nome":"{{nome}}","dataNascimento":"2000-01-01","email":"{{usuario["email"]}}","emailConfirmado":{{usuario["emailConfirmado"]!.ToJsonString()}}}
            """;

        ((string)usuario["email"]!).Should().StartWith("limite_");
        DeveSer(usuario, Esperado("Conta Teste"));
        DeveSer(
            await LerAsync(await client.PutAsJsonAsync("/api/usuarios/me", new UsuarioAlterarDTO { Nome = "Ana", DataNascimento = new DateOnly(2000, 1, 1) })),
            Esperado("Ana"));
    }
}
