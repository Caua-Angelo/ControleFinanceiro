using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Integration.Helpers;
using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class TransacaoControllerTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;
    private readonly CustomWebApplicationFactory _factory;

    public TransacaoControllerTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    private async Task<string> CriarUsuarioEObterTokenAsync(string email)
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();

        db.Usuario.Add(new Usuario(
            "Cauã",
            new DateOnly(2000, 1, 1),
            email,
            BCrypt.Net.BCrypt.HashPassword("senha123")
        ));

        await db.SaveChangesAsync();

        return await AuthHelper.ObterTokenAsync(
            _client,
            email,
            "senha123"
        );
    }

    private async Task<Categoria> CriarCategoriaAsync(
        string descricao,
        FinalidadeCategoria finalidade)
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();

        var categoria = new Categoria(descricao, finalidade);

        db.Categoria.Add(categoria);

        await db.SaveChangesAsync();

        return categoria;
    }

    private async Task<Categoria> CriarCategoriaPrivadaAsync(
        string emailProprietario,
        string descricao,
        FinalidadeCategoria finalidade)
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
        var usuario = db.Usuario.Single(u => u.Email == emailProprietario);
        var categoria = new Categoria(descricao, finalidade)
        {
            UsuarioId = usuario.Id
        };

        db.Categoria.Add(categoria);
        await db.SaveChangesAsync();

        return categoria;
    }

    private async Task<int> CriarCartaoAsync(string emailProprietario)
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
        var usuario = db.Usuario.Single(u => u.Email == emailProprietario);

        var cartao = new Cartao(
            "Nubank",
            "cartao-roxo",
            10,
            17,
            usuario
        );
        db.Cartao.Add(cartao);

        await db.SaveChangesAsync();
        return cartao.Id;
    }

    [Fact]
    public async Task Get_SemToken_DeveRetornar401()
    {
        var response = await _client.GetAsync("/api/transacoes");

        response.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Post_DescricaoComSinalDeMais_DeveSalvarIgual()
    {
        var token = await CriarUsuarioEObterTokenAsync("transacao_mais@teste.com");
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var categoria = await CriarCategoriaAsync("Tesouro IPCA+", FinalidadeCategoria.Investimento);

        var response = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "Tesouro IPCA+ 2035",
            Valor = 500,
            Tipo = TipoTransacao.Investimento,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Now)
        });

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
        db.Transacao.Where(t => t.CategoriaId == categoria.Id).Select(t => t.Descricao)
            .Should().Equal("Tesouro IPCA+ 2035");
    }

    [Fact]
    public async Task Post_CriarTransacao_DeveRetornar201()
    {
        // Arrange
        var token = await CriarUsuarioEObterTokenAsync(
            "transacao_criar@teste.com"
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var categoria = await CriarCategoriaAsync(
            "Salario",
            FinalidadeCategoria.Receita
        );

        var dto = new TransacaoCriarDTO
        {
            Descricao = "Salario",
            Valor = 3000,
            Tipo = TipoTransacao.Receita,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Now)
        };

        // Act
        var response = await _client.PostAsJsonAsync(
            "/api/transacoes",
            dto
        );

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Created);

        var body = await response.Content
            .ReadFromJsonAsync<TransacaoConsultarDTO>();

        body.Should().NotBeNull();
        body!.Descricao.Should().Be("Salario");
        body.Valor.Should().Be(3000);
    }

    [Fact]
    public async Task Investimento_CriarEditarEConsultar_DeveRetornarTipoInvestimento()
    {
        var token = await CriarUsuarioEObterTokenAsync(
            "investimento_criar@teste.com"
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var categoria = await CriarCategoriaAsync(
            "Acoes",
            FinalidadeCategoria.Investimento
        );

        var criarDto = new TransacaoCriarDTO
        {
            Descricao = "Aporte mensal",
            Valor = 250,
            Tipo = TipoTransacao.Investimento,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Today)
        };

        var criarResponse = await _client.PostAsJsonAsync(
            "/api/transacoes",
            criarDto
        );

        criarResponse.StatusCode.Should().Be(HttpStatusCode.Created);
        var criada = await criarResponse.Content
            .ReadFromJsonAsync<TransacaoConsultarDTO>();
        criada.Should().NotBeNull();
        criada!.Tipo.Should().Be(TipoTransacao.Investimento);
        criada.FinalidadeCategoria.Should().Be(FinalidadeCategoria.Investimento);

        var atualizarDto = new TransacaoAtualizarDTO
        {
            Descricao = "Aporte atualizado",
            Valor = 300,
            Tipo = TipoTransacao.Investimento,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Today)
        };

        var atualizarResponse = await _client.PutAsJsonAsync(
            $"/api/transacoes/{criada.Id}",
            atualizarDto
        );

        atualizarResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var consultaResponse = await _client.GetAsync(
            $"/api/transacoes/{criada.Id}"
        );
        consultaResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var consultada = await consultaResponse.Content
            .ReadFromJsonAsync<TransacaoConsultarDTO>();
        consultada.Should().NotBeNull();
        consultada!.Tipo.Should().Be(TipoTransacao.Investimento);
        consultada.Descricao.Should().Be("Aporte atualizado");

        var listaResponse = await _client.GetAsync("/api/transacoes");
        listaResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var lista = await listaResponse.Content
            .ReadFromJsonAsync<IEnumerable<TransacaoConsultarDTO>>();
        lista.Should().Contain(t =>
            t.Id == criada.Id && t.Tipo == TipoTransacao.Investimento);
    }

    [Theory]
    [InlineData(TipoTransacao.Receita, FinalidadeCategoria.Receita)]
    [InlineData(TipoTransacao.Investimento, FinalidadeCategoria.Investimento)]
    public async Task Post_CartaoEmTipoDiferenteDeDespesa_DeveRetornar400(
        TipoTransacao tipo,
        FinalidadeCategoria finalidade)
    {
        var email = $"cartao_tipo_{Guid.NewGuid():N}@teste.com";
        var token = await CriarUsuarioEObterTokenAsync(email);
        var cartaoId = await CriarCartaoAsync(email);
        var categoria = await CriarCategoriaAsync("Categoria valida", finalidade);

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "Movimentacao com cartao",
            Valor = 100,
            Tipo = tipo,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Today),
            CartaoId = cartaoId
        });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Theory]
    [InlineData(TipoTransacao.Receita, FinalidadeCategoria.Receita)]
    [InlineData(TipoTransacao.Despesa, FinalidadeCategoria.Despesa)]
    [InlineData(TipoTransacao.Investimento, FinalidadeCategoria.Investimento)]
    public async Task DataFutura_AceitaAoCriarEEditar_ERecusaDepoisDe5Anos(
        TipoTransacao tipo,
        FinalidadeCategoria finalidade)
    {
        var hoje = DateOnly.FromDateTime(DateTime.Today);
        var email = $"data_futura_{Guid.NewGuid():N}@teste.com";
        var token = await CriarUsuarioEObterTokenAsync(email);
        var categoria = await CriarCategoriaAsync("Categoria valida", finalidade);

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "Movimentacao futura",
            Valor = 100,
            Tipo = tipo,
            CategoriaId = categoria.Id,
            Data = hoje.AddMonths(1)
        });

        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var criada = (await response.Content.ReadFromJsonAsync<TransacaoConsultarDTO>())!;
        criada.Data.Should().Be(hoje.AddMonths(1));

        Task<HttpResponseMessage> EditarAsync(DateOnly data) =>
            _client.PutAsJsonAsync($"/api/transacoes/{criada.Id}", new TransacaoAtualizarDTO
            {
                Descricao = "Movimentacao futura",
                Valor = 100,
                Tipo = tipo,
                CategoriaId = categoria.Id,
                Data = data
            });

        (await EditarAsync(hoje.AddMonths(2))).StatusCode.Should().Be(HttpStatusCode.OK);

        var recusada = await EditarAsync(hoje.AddYears(180));
        recusada.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(recusada)).Should().Be("A data da transação pode ser de até 5 anos à frente.");
    }

    [Fact]
    public async Task Post_CategoriaPrivadaDeOutraConta_DeveBloquearMasCategoriaGlobalPodeSerUsada()
    {
        var emailProprietario = $"categoria_owner_{Guid.NewGuid():N}@teste.com";
        var emailOutroUsuario = $"categoria_user_{Guid.NewGuid():N}@teste.com";
        await CriarUsuarioEObterTokenAsync(emailProprietario);
        var tokenOutroUsuario = await CriarUsuarioEObterTokenAsync(emailOutroUsuario);
        var privada = await CriarCategoriaPrivadaAsync(
            emailProprietario,
            "Categoria privada",
            FinalidadeCategoria.Receita
        );
        var global = await CriarCategoriaAsync(
            "Categoria global",
            FinalidadeCategoria.Receita
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", tokenOutroUsuario);

        var requestPrivada = new TransacaoCriarDTO
        {
            Descricao = "Tentativa privada",
            Valor = 100,
            Tipo = TipoTransacao.Receita,
            CategoriaId = privada.Id,
            Data = DateOnly.FromDateTime(DateTime.Today)
        };

        var responsePrivada = await _client.PostAsJsonAsync(
            "/api/transacoes",
            requestPrivada
        );
        responsePrivada.StatusCode.Should().Be(HttpStatusCode.Conflict);

        var responseGlobal = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "Uso de categoria global",
            Valor = 100,
            Tipo = TipoTransacao.Receita,
            CategoriaId = global.Id,
            Data = DateOnly.FromDateTime(DateTime.Today)
        });

        responseGlobal.StatusCode.Should().Be(HttpStatusCode.Created);
    }

    [Fact]
    public async Task Get_ListarTransacoes_DeveRetornar200()
    {
        // Arrange
        var token = await CriarUsuarioEObterTokenAsync(
            "transacao_listar@teste.com"
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        // Act
        var response = await _client.GetAsync("/api/transacoes");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var body = await response.Content
            .ReadFromJsonAsync<IEnumerable<TransacaoConsultarDTO>>();

        body.Should().NotBeNull();
    }

    [Fact]
    public async Task Get_ListarTransacoes_NaoRetornaTransacoesDeOutroUsuario()
    {
        // O lançamento "futuro" de cada conta é uma compra no cartão de hoje, cuja fatura pode cair no mês seguinte.
        var emailA = $"isolamento_a_{Guid.NewGuid():N}@teste.com";
        var emailB = $"isolamento_b_{Guid.NewGuid():N}@teste.com";
        var tokenA = await CriarUsuarioEObterTokenAsync(emailA);
        var tokenB = await CriarUsuarioEObterTokenAsync(emailB);
        var cartaoA = await CriarCartaoAsync(emailA);
        var cartaoB = await CriarCartaoAsync(emailB);
        var categoria = await CriarCategoriaAsync("Despesa isolamento", FinalidadeCategoria.Despesa);

        async Task<TransacaoConsultarDTO> CriarCompraNoCartaoAsync(string token, int cartaoId, string descricao)
        {
            _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

            var response = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
            {
                Descricao = descricao,
                Valor = 150,
                Tipo = TipoTransacao.Despesa,
                CategoriaId = categoria.Id,
                Data = DateOnly.FromDateTime(DateTime.Today),
                CartaoId = cartaoId
            });

            response.StatusCode.Should().Be(HttpStatusCode.Created);

            return (await response.Content.ReadFromJsonAsync<TransacaoConsultarDTO>())!;
        }

        var transacaoA = await CriarCompraNoCartaoAsync(tokenA, cartaoA, "Compra da conta A");
        var transacaoB = await CriarCompraNoCartaoAsync(tokenB, cartaoB, "Compra da conta B");

        async Task<List<TransacaoConsultarDTO>> ListarAsync(string token)
        {
            _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

            var response = await _client.GetAsync("/api/transacoes");
            response.StatusCode.Should().Be(HttpStatusCode.OK);

            return (await response.Content.ReadFromJsonAsync<List<TransacaoConsultarDTO>>())!;
        }

        var listaA = await ListarAsync(tokenA);
        var listaB = await ListarAsync(tokenB);

        listaA.Should().Contain(t => t.Id == transacaoA.Id);
        listaA.Should().NotContain(t => t.Id == transacaoB.Id);
        listaA.Select(t => t.UsuarioId).Distinct().Should().ContainSingle().Which.Should().Be(transacaoA.UsuarioId);

        listaB.Should().Contain(t => t.Id == transacaoB.Id);
        listaB.Should().NotContain(t => t.Id == transacaoA.Id);
        listaB.Select(t => t.UsuarioId).Distinct().Should().ContainSingle().Which.Should().Be(transacaoB.UsuarioId);
    }

    [Fact]
    public async Task Delete_TransacaoExistente_DeveRetornar204()
    {
        // Arrange
        var token = await CriarUsuarioEObterTokenAsync(
            "transacao_deletar@teste.com"
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var categoria = await CriarCategoriaAsync(
            "Alimentacao",
            FinalidadeCategoria.Despesa
        );

        var dto = new TransacaoCriarDTO
        {
            Descricao = "Almoco",
            Valor = 50,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Now)
        };

        var criar = await _client.PostAsJsonAsync(
            "/api/transacoes",
            dto
        );

        var transacaoCriada = await criar.Content
            .ReadFromJsonAsync<TransacaoConsultarDTO>();

        // Act
        var response = await _client.DeleteAsync(
            $"/api/transacoes/{transacaoCriada!.Id}"
        );

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task GetById_TransacaoInexistente_DeveRetornar404()
    {
        // Arrange
        var token = await CriarUsuarioEObterTokenAsync(
            "transacao_getbyid404@teste.com"
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        // Act
        var response = await _client.GetAsync("/api/transacoes/99999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Delete_TransacaoInexistente_DeveRetornar404()
    {
        // Arrange
        var token = await CriarUsuarioEObterTokenAsync(
            "transacao_delete404@teste.com"
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        // Act
        var response = await _client.DeleteAsync("/api/transacoes/99999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Post_CriarTransacao_ComDescricaoInvalida_DeveRetornar400()
    {
        // Arrange
        var token = await CriarUsuarioEObterTokenAsync(
            "transacao_400@teste.com"
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var categoria = await CriarCategoriaAsync(
            "Salario",
            FinalidadeCategoria.Receita
        );

        var dto = new TransacaoCriarDTO
        {
            Descricao = "A",
            Valor = 100,
            Tipo = TipoTransacao.Receita,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Today)
        };

        // Act
        var response = await _client.PostAsJsonAsync(
            "/api/transacoes",
            dto
        );

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Post_CriarTransacao_ComCategoriaIncompativel_DeveRetornar409()
    {
        // Arrange
        var token = await CriarUsuarioEObterTokenAsync(
            "transacao_incompativel@teste.com"
        );

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var categoria = await CriarCategoriaAsync(
            "Alimentacao",
            FinalidadeCategoria.Despesa
        );

        var dto = new TransacaoCriarDTO
        {
            Descricao = "Salario",
            Valor = 3000,
            Tipo = TipoTransacao.Receita,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Today)
        };

        // Act
        var response = await _client.PostAsJsonAsync(
            "/api/transacoes",
            dto
        );

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task GetById_TransacaoDeOutroUsuario_DeveRetornar403()
    {
        // usuário 1
        var token1 = await CriarUsuarioEObterTokenAsync(
            "user1@teste.com"
        );

        // usuário 2
        var token2 = await CriarUsuarioEObterTokenAsync(
            "user2@teste.com"
        );

        var categoria = await CriarCategoriaAsync(
            "Alimentacao",
            FinalidadeCategoria.Despesa
        );

        // cria transação com user1
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token1);

        var dto = new TransacaoCriarDTO
        {
            Descricao = "Almoco",
            Valor = 50,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Now)
        };

        var criar = await _client.PostAsJsonAsync(
            "/api/transacoes",
            dto
        );

        var transacao = await criar.Content
            .ReadFromJsonAsync<TransacaoConsultarDTO>();

        // tenta acessar com user2
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", token2);

        var response = await _client.GetAsync(
            $"/api/transacoes/{transacao!.Id}"
        );

        response.StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }
    [Fact]
    public async Task Quantidade_CompraEVenda_GravaEditaEDevolve()
    {
        var token = await CriarUsuarioEObterTokenAsync($"quantidade_{Guid.NewGuid():N}@teste.com");
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var acoes = await CriarCategoriaAsync("Ações e fundos", FinalidadeCategoria.Investimento);
        var vendas = await CriarCategoriaAsync(Transacao.CategoriaVendas, FinalidadeCategoria.Receita);

        var compra = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "PETR4",
            Valor = 200,
            Tipo = TipoTransacao.Investimento,
            CategoriaId = acoes.Id,
            Data = DateOnly.FromDateTime(DateTime.Today),
            Quantidade = 10
        });
        compra.StatusCode.Should().Be(HttpStatusCode.Created);
        (await compra.Content.ReadFromJsonAsync<TransacaoConsultarDTO>())!.Quantidade.Should().Be(10);

        var venda = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "PETR4",
            Valor = 125,
            Tipo = TipoTransacao.Receita,
            CategoriaId = vendas.Id,
            Data = DateOnly.FromDateTime(DateTime.Today),
            Quantidade = 0.5m
        });
        venda.StatusCode.Should().Be(HttpStatusCode.Created);
        var id = (await venda.Content.ReadFromJsonAsync<TransacaoConsultarDTO>())!.Id;

        var editada = await _client.PutAsJsonAsync($"/api/transacoes/{id}", new TransacaoAtualizarDTO
        {
            Descricao = "PETR4",
            Valor = 125,
            Tipo = TipoTransacao.Receita,
            CategoriaId = vendas.Id,
            Data = DateOnly.FromDateTime(DateTime.Today),
            Quantidade = 5
        });
        editada.StatusCode.Should().Be(HttpStatusCode.OK);

        var consultada = await _client.GetFromJsonAsync<TransacaoConsultarDTO>($"/api/transacoes/{id}");
        consultada!.Quantidade.Should().Be(5);
    }

    [Theory]
    [InlineData("Salario", 10)]
    [InlineData(Transacao.CategoriaVendas, 0)]
    [InlineData(Transacao.CategoriaVendas, -1)]
    public async Task Quantidade_ForaDaVendaOuInvalida_DeveRetornar400(string categoriaReceita, int quantidade)
    {
        var token = await CriarUsuarioEObterTokenAsync($"quantidade_recusada_{Guid.NewGuid():N}@teste.com");
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var categoria = await CriarCategoriaAsync(categoriaReceita, FinalidadeCategoria.Receita);

        var response = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "Recebimento",
            Valor = 100,
            Tipo = TipoTransacao.Receita,
            CategoriaId = categoria.Id,
            Data = DateOnly.FromDateTime(DateTime.Today),
            Quantidade = quantidade
        });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
        db.Transacao.Count(t => t.CategoriaId == categoria.Id).Should().Be(0);
    }

    [Fact]
    public async Task Devolucao_EmDespesa_GravaEditaEDevolve()
    {
        var token = await CriarUsuarioEObterTokenAsync($"devolucao_{Guid.NewGuid():N}@teste.com");
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var roupas = await CriarCategoriaAsync("Roupas e acessórios", FinalidadeCategoria.Despesa);

        var criada = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "Estorno Renner",
            Valor = 89.90m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = roupas.Id,
            Data = DateOnly.FromDateTime(DateTime.Today),
            Devolucao = true
        });
        criada.StatusCode.Should().Be(HttpStatusCode.Created);
        var id = (await criada.Content.ReadFromJsonAsync<TransacaoConsultarDTO>())!.Id;
        (await _client.GetFromJsonAsync<TransacaoConsultarDTO>($"/api/transacoes/{id}"))!.Devolucao.Should().BeTrue();

        var editada = await _client.PutAsJsonAsync($"/api/transacoes/{id}", new TransacaoAtualizarDTO
        {
            Descricao = "Renner",
            Valor = 89.90m,
            Tipo = TipoTransacao.Despesa,
            CategoriaId = roupas.Id,
            Data = DateOnly.FromDateTime(DateTime.Today),
            Devolucao = false
        });
        editada.StatusCode.Should().Be(HttpStatusCode.OK);
        (await _client.GetFromJsonAsync<TransacaoConsultarDTO>($"/api/transacoes/{id}"))!.Devolucao.Should().BeFalse();
    }

    [Fact]
    public async Task Devolucao_EmReceita_DeveRetornar400()
    {
        var token = await CriarUsuarioEObterTokenAsync($"devolucao_receita_{Guid.NewGuid():N}@teste.com");
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        var reembolsos = await CriarCategoriaAsync("Reembolsos", FinalidadeCategoria.Receita);

        var response = await _client.PostAsJsonAsync("/api/transacoes", new TransacaoCriarDTO
        {
            Descricao = "Reembolso consulta",
            Valor = 250,
            Tipo = TipoTransacao.Receita,
            CategoriaId = reembolsos.Id,
            Data = DateOnly.FromDateTime(DateTime.Today),
            Devolucao = true
        });

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
        db.Transacao.Count(t => t.CategoriaId == reembolsos.Id).Should().Be(0);
    }
}
