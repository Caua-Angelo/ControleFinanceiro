using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Application.DTO.CompraParcelada;
using ControleFinanceiro.Application.DTO.Meta;
using ControleFinanceiro.Application.DTO.Orcamento;
using ControleFinanceiro.Application.DTO.Recorrencia;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Integration.Controllers;

/// <summary>
/// Em cada teste, a segunda conta tenta usar o que é da primeira. Além do status,
/// os testes conferem com a dona que nada mudou.
/// </summary>
public class IsolamentoEntreUsuariosTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public IsolamentoEntreUsuariosTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    // Cartões

    [Fact]
    public async Task Cartao_ListaSoMostraOsDaPropriaConta()
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();

        var lista = await outra.Client.GetFromJsonAsync<List<CartaoConsultarDTO>>("/api/Cartao");

        lista!.Select(c => c.Id).Should().Equal(outra.CartaoId).And.NotContain(dona.CartaoId);
    }

    [Theory]
    [InlineData("GET")]
    [InlineData("PUT")]
    [InlineData("DELETE")]
    public async Task Cartao_DeOutraConta_Retorna404ENaoMuda(string metodo)
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();

        var response = await EnviarAsync(outra, metodo, $"/api/Cartao/{dona.CartaoId}", new CartaoAlterarDTO
        {
            Nome = "Invadido",
            Imagem = "cartao-laranja",
            DiaFechamento = 1,
            DiaVencimento = 8
        });

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        var cartao = await dona.Client.GetFromJsonAsync<CartaoConsultarDTO>($"/api/Cartao/{dona.CartaoId}");
        cartao!.Nome.Should().Be("Nubank");
        cartao.DiaFechamento.Should().Be(10);
    }

    // Categorias

    [Fact]
    public async Task Categoria_AMesmaListaParaTodasAsContas()
    {
        var primeira = await CriarContaAsync();
        var segunda = await CriarContaAsync();
        var antiga = await LimiteUsoHelper.CriarCategoriaComDonoAsync(_factory);

        var lista = await primeira.Client.GetFromJsonAsync<List<CategoriaConsultarDTO>>("/api/categorias");

        (await segunda.Client.GetFromJsonAsync<List<CategoriaConsultarDTO>>("/api/categorias")).Should().BeEquivalentTo(lista);
        lista!.Select(c => c.Id).Should().Contain([primeira.CategoriaId, segunda.CategoriaId]).And.NotContain(antiga);
    }

    [Fact]
    public async Task Transacao_ComCategoriaForaDaListaFixa_Retorna409()
    {
        var conta = await CriarContaAsync();
        var antiga = await LimiteUsoHelper.CriarCategoriaComDonoAsync(_factory);

        (await conta.Client.PostAsJsonAsync("/api/transacoes", NovaTransacao(antiga, null)))
            .StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    // Compras parceladas e parcelas

    [Theory]
    [InlineData("GET")]
    [InlineData("PUT")]
    [InlineData("DELETE")]
    public async Task Compra_DeOutraConta_Retorna403ENaoMuda(string metodo)
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();
        var compra = await CriarCompraAsync(dona);

        var response = await EnviarAsync(
            outra, metodo, $"/api/CompraParcelada/{compra.Id}", AlteracaoDeCompra(outra.CartaoId, outra.CategoriaId));

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await BuscarCompraAsync(dona, compra.Id)).Should().BeEquivalentTo(compra);
    }

    [Theory]
    [InlineData("pagar", false)]
    [InlineData("reabrir", true)]
    public async Task Parcela_DeOutraConta_Retorna403ENaoMuda(string acao, bool jaPaga)
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();
        var compra = await CriarCompraAsync(dona);
        var parcelaId = compra.Parcelas.First().Id;
        if (jaPaga)
        {
            (await dona.Client.PatchAsync($"/api/CompraParcelada/parcelas/{parcelaId}/pagar", null))
                .StatusCode.Should().Be(HttpStatusCode.NoContent);
        }

        var response = await outra.Client.PatchAsync($"/api/CompraParcelada/parcelas/{parcelaId}/{acao}", null);

        // 401 faria o site encerrar a sessão de quem está logado.
        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await BuscarCompraAsync(dona, compra.Id)).Parcelas.Single(p => p.Id == parcelaId).Paga.Should().Be(jaPaga);
    }

    [Theory]
    [InlineData(true, false)]
    [InlineData(false, true)]
    public async Task Compra_ComCartaoAlheioOuCategoriaComDono_Retorna409(bool cartaoAlheio, bool categoriaComDono)
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();
        var compra = await CriarCompraAsync(outra);
        var cartaoId = cartaoAlheio ? dona.CartaoId : outra.CartaoId;
        var categoriaId = categoriaComDono ? await LimiteUsoHelper.CriarCategoriaComDonoAsync(_factory) : outra.CategoriaId;

        var criar = await outra.Client.PostAsJsonAsync("/api/CompraParcelada", NovaCompra(cartaoId, categoriaId));
        var alterar = await outra.Client.PutAsJsonAsync(
            $"/api/CompraParcelada/{compra.Id}", AlteracaoDeCompra(cartaoId, categoriaId));

        criar.StatusCode.Should().Be(HttpStatusCode.Conflict);
        alterar.StatusCode.Should().Be(HttpStatusCode.Conflict);
        var compras = await outra.Client.GetFromJsonAsync<List<CompraParceladaResponseDTO>>("/api/CompraParcelada");
        compras.Should().ContainSingle().Which.Should().BeEquivalentTo(compra);
    }

    // Transações

    [Theory]
    [InlineData("PUT")]
    [InlineData("DELETE")]
    public async Task Transacao_DeOutraConta_Retorna403ENaoMuda(string metodo)
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();
        var id = await CriarTransacaoAsync(dona);

        var response = await EnviarAsync(outra, metodo, $"/api/transacoes/{id}", new TransacaoAtualizarDTO
        {
            Descricao = "Invadida",
            Valor = 1m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = outra.CategoriaId,
            Data = new DateOnly(2026, 12, 1)
        });

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        var transacao = await dona.Client.GetFromJsonAsync<TransacaoConsultarDTO>($"/api/transacoes/{id}");
        transacao!.Descricao.Should().Be("Feira");
    }

    [Theory]
    [InlineData(true, false)]
    [InlineData(false, true)]
    public async Task Transacao_ComCartaoAlheioOuCategoriaComDono_Retorna409(bool cartaoAlheio, bool categoriaComDono)
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();
        var id = await CriarTransacaoAsync(outra);
        var cartaoId = cartaoAlheio ? dona.CartaoId : outra.CartaoId;
        var categoriaId = categoriaComDono ? await LimiteUsoHelper.CriarCategoriaComDonoAsync(_factory) : outra.CategoriaId;

        var criar = await outra.Client.PostAsJsonAsync("/api/transacoes", NovaTransacao(categoriaId, cartaoId));
        var alterar = await outra.Client.PutAsJsonAsync($"/api/transacoes/{id}", new TransacaoAtualizarDTO
        {
            Descricao = "Feira",
            Valor = 50m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = categoriaId,
            CartaoId = cartaoId,
            Data = new DateOnly(2026, 12, 1)
        });

        criar.StatusCode.Should().Be(HttpStatusCode.Conflict);
        alterar.StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    // Recorrências

    [Theory]
    [InlineData("PUT", "")]
    [InlineData("DELETE", "")]
    [InlineData("PATCH", "/pausar")]
    [InlineData("PATCH", "/retomar")]
    public async Task Recorrencia_DeOutraConta_Retorna403ENaoMuda(string metodo, string acao)
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();
        var criada = await CriarAsync<RecorrenciaConsultarDTO>(
            dona.Client, "/api/recorrencias", NovaRecorrencia(dona.CategoriaId, null));

        var response = await EnviarAsync(
            outra, metodo, $"/api/recorrencias/{criada.Id}{acao}", AlteracaoDeRecorrencia(outra.CategoriaId, null));

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        (await outra.Client.GetFromJsonAsync<List<RecorrenciaConsultarDTO>>("/api/recorrencias")).Should().BeEmpty();
        (await dona.Client.GetFromJsonAsync<List<RecorrenciaConsultarDTO>>("/api/recorrencias"))
            .Should().ContainSingle().Which.Should().BeEquivalentTo(criada);
    }

    [Theory]
    [InlineData(true, false)]
    [InlineData(false, true)]
    public async Task Recorrencia_ComCartaoAlheioOuCategoriaComDono_Retorna409(bool cartaoAlheio, bool categoriaComDono)
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();
        var criada = await CriarAsync<RecorrenciaConsultarDTO>(
            outra.Client, "/api/recorrencias", NovaRecorrencia(outra.CategoriaId, null));
        var cartaoId = cartaoAlheio ? dona.CartaoId : outra.CartaoId;
        var categoriaId = categoriaComDono ? await LimiteUsoHelper.CriarCategoriaComDonoAsync(_factory) : outra.CategoriaId;

        var criar = await outra.Client.PostAsJsonAsync("/api/recorrencias", NovaRecorrencia(categoriaId, cartaoId));
        var alterar = await outra.Client.PutAsJsonAsync(
            $"/api/recorrencias/{criada.Id}", AlteracaoDeRecorrencia(categoriaId, cartaoId));

        criar.StatusCode.Should().Be(HttpStatusCode.Conflict);
        alterar.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await outra.Client.GetFromJsonAsync<List<RecorrenciaConsultarDTO>>("/api/recorrencias"))
            .Should().ContainSingle().Which.Should().BeEquivalentTo(criada);
    }

    private static RecorrenciaCriarDTO NovaRecorrencia(int categoriaId, int? cartaoId) => new()
    {
        Descricao = "Academia",
        Valor = 90m,
        Tipo = TipoTransacao.Despesa,
        CategoriaId = categoriaId,
        CartaoId = cartaoId,
        Data = DateOnly.FromDateTime(DateTime.UtcNow).AddDays(10)
    };

    private static RecorrenciaAtualizarDTO AlteracaoDeRecorrencia(int categoriaId, int? cartaoId) => new()
    {
        Descricao = "Invadida",
        Valor = 1m,
        CategoriaId = categoriaId,
        CartaoId = cartaoId,
        DiaDoMes = 1
    };

    // Orçamentos

    [Fact]
    public async Task Orcamento_CategoriaForaDaListaFixa_Retorna409ENaoGrava()
    {
        var conta = await CriarContaAsync();
        var antiga = await LimiteUsoHelper.CriarCategoriaComDonoAsync(_factory);

        var response = await conta.Client.PutAsJsonAsync("/api/orcamentos", new[]
        {
            new OrcamentoDTO { CategoriaId = conta.CategoriaId, Valor = 100m },
            new OrcamentoDTO { CategoriaId = antiga, Valor = 1m }
        });

        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimitesAsync(conta)).Should().BeEmpty();
    }

    [Fact]
    public async Task Orcamento_CategoriaBasica_CadaContaTemOSeuLimite()
    {
        var categoria = new Categoria("Transporte", FinalidadeCategoria.Despesa);
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
            db.Categoria.Add(categoria);
            await db.SaveChangesAsync();
        }
        var primeira = await CriarContaAsync();
        var segunda = await CriarContaAsync();

        await DefinirLimiteAsync(primeira, categoria.Id, 300m);
        await DefinirLimiteAsync(segunda, categoria.Id, 150m);

        (await LimitesAsync(primeira)).Should().ContainSingle().Which.Valor.Should().Be(300m);
        (await LimitesAsync(segunda)).Should().ContainSingle().Which.Valor.Should().Be(150m);
    }

    private static async Task DefinirLimiteAsync(Conta conta, int categoriaId, decimal valor) =>
        (await conta.Client.PutAsJsonAsync("/api/orcamentos", new[] { new OrcamentoDTO { CategoriaId = categoriaId, Valor = valor } }))
            .StatusCode.Should().Be(HttpStatusCode.OK);

    private static async Task<List<OrcamentoDTO>> LimitesAsync(Conta conta) =>
        (await conta.Client.GetFromJsonAsync<List<OrcamentoDTO>>("/api/orcamentos"))!;

    // Metas

    [Theory]
    [InlineData("PUT", "")]
    [InlineData("DELETE", "")]
    [InlineData("PATCH", "/guardar")]
    [InlineData("PATCH", "/retirar")]
    public async Task Meta_DeOutraConta_Retorna404ENaoMuda(string metodo, string acao)
    {
        var dona = await CriarContaAsync();
        var outra = await CriarContaAsync();
        var criada = await CriarAsync<MetaDTO>(dona.Client, "/api/metas", new MetaSalvarDTO { Nome = "Viagem", Valor = 2000m });
        await dona.Client.PatchAsJsonAsync($"/api/metas/{criada.Id}/guardar", new MetaMovimentoDTO { Valor = 100m });

        // O mesmo corpo serve para alterar (nome e valor) e para guardar ou retirar (valor).
        var response = await outra.Client.SendAsync(new HttpRequestMessage(new HttpMethod(metodo), $"/api/metas/{criada.Id}{acao}")
        {
            Content = JsonContent.Create(new MetaSalvarDTO { Nome = "Invadida", Valor = 50m })
        });

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
        (await outra.Client.GetFromJsonAsync<List<MetaDTO>>("/api/metas")).Should().BeEmpty();
        (await dona.Client.GetFromJsonAsync<List<MetaDTO>>("/api/metas")).Should().ContainSingle()
            .Which.Should().BeEquivalentTo(new { criada.Id, Nome = "Viagem", Valor = 2000m, Guardado = 100m });
    }

    private sealed record Conta(HttpClient Client, int CartaoId, int CategoriaId);

    private async Task<Conta> CriarContaAsync()
    {
        const string senha = "senha123";
        var email = $"isolamento_{Guid.NewGuid():N}@teste.com";
        var usuario = new Usuario("Conta Teste", new DateOnly(2000, 1, 1), email, BCrypt.Net.BCrypt.HashPassword(senha));

        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
            db.Usuario.Add(usuario);
            await db.SaveChangesAsync();
        }

        var client = _factory.CreateClient();
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", await AuthHelper.ObterTokenAsync(client, email, senha));

        var cartao = await CriarAsync<CartaoConsultarDTO>(client, "/api/Cartao", new CartaoIncluirDTO
        {
            Nome = "Nubank",
            Imagem = "cartao-roxo",
            DiaFechamento = 10,
            DiaVencimento = 17
        });
        var categoria = await LimiteUsoHelper.CriarCategoriaAsync(_factory, "Mercado");

        return new Conta(client, cartao.Id, categoria);
    }

    private static async Task<T> CriarAsync<T>(HttpClient client, string rota, object dto)
    {
        var response = await client.PostAsJsonAsync(rota, dto);
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        return (await response.Content.ReadFromJsonAsync<T>())!;
    }

    private static Task<HttpResponseMessage> EnviarAsync(Conta conta, string metodo, string rota, object dto) =>
        conta.Client.SendAsync(new HttpRequestMessage(new HttpMethod(metodo), rota)
        {
            Content = metodo == "PUT" ? JsonContent.Create(dto) : null
        });

    private static Task<CompraParceladaResponseDTO> CriarCompraAsync(Conta conta) =>
        CriarAsync<CompraParceladaResponseDTO>(
            conta.Client, "/api/CompraParcelada", NovaCompra(conta.CartaoId, conta.CategoriaId));

    private static async Task<CompraParceladaResponseDTO> BuscarCompraAsync(Conta conta, int id) =>
        (await conta.Client.GetFromJsonAsync<CompraParceladaResponseDTO>($"/api/CompraParcelada/{id}"))!;

    private static async Task<int> CriarTransacaoAsync(Conta conta) =>
        (await CriarAsync<TransacaoConsultarDTO>(
            conta.Client, "/api/transacoes", NovaTransacao(conta.CategoriaId, null))).Id;

    private static CompraParceladaCriarDTO NovaCompra(int cartaoId, int categoriaId) => new()
    {
        Descricao = "Monitor",
        ValorTotal = 600m,
        QuantidadeParcelas = 3,
        DataCompra = new DateOnly(2026, 12, 1),
        CartaoId = cartaoId,
        CategoriaId = categoriaId
    };

    private static CompraParceladaAtualizarDTO AlteracaoDeCompra(int cartaoId, int categoriaId) => new()
    {
        Descricao = "Invadida",
        ValorTotal = 100m,
        QuantidadeParcelas = 2,
        DataCompra = new DateOnly(2026, 12, 2),
        CartaoId = cartaoId,
        CategoriaId = categoriaId
    };

    private static TransacaoCriarDTO NovaTransacao(int categoriaId, int? cartaoId) => new()
    {
        Descricao = "Feira",
        Valor = 50m,
        Tipo = TipoTransacao.Despesa,
        CategoriaId = categoriaId,
        CartaoId = cartaoId,
        Data = new DateOnly(2026, 12, 1)
    };
}
