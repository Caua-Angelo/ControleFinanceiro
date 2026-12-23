using ControleFinanceiro.Application.DTO.Recorrencia;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class RecorrenciaControllerTests : IClassFixture<RecorrenciasFactory>, IClassFixture<RecorrenciasComLimiteBaixoFactory>
{
    private readonly RecorrenciasFactory _factory;
    private readonly RecorrenciasComLimiteBaixoFactory _limiteBaixo;

    public RecorrenciaControllerTests(RecorrenciasFactory factory, RecorrenciasComLimiteBaixoFactory limiteBaixo)
    {
        _factory = factory;
        _limiteBaixo = limiteBaixo;
    }

    [Fact]
    public async Task SemToken_Retorna401() =>
        (await _factory.CreateClient().GetAsync("/api/recorrencias")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

    [Fact]
    public async Task Criar_LancaOsMesesAteHojeEDevolveAProxima()
    {
        var (client, categoria, cartao) = await RecorrenciaHelper.CriarContaAsync(_factory);

        var criada = await RecorrenciaHelper.CriarAsync(client,
            RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 4, 10), cartao, new DateOnly(2026, 12, 1)));

        criada.Should().BeEquivalentTo(new
        {
            Descricao = "Aluguel",
            CategoriaDescricao = "Moradia",
            CartaoNome = "Nubank",
            DiaDoMes = 10,
            ProximaData = new DateOnly(2026, 7, 10),
            MesFinal = new DateOnly(2026, 12, 1),
            Situacao = "ativa"
        });
        var transacoes = await RecorrenciaHelper.TransacoesAsync(client);
        transacoes.Select(t => t.Data.Month).Should().Equal(4, 5, 6);
        transacoes.Should().OnlyContain(t => t.RecorrenciaId == criada.Id && t.CartaoId == cartao);
    }

    [Fact]
    public async Task Criar_ComecoAntigoDemais_Retorna400SemGravar()
    {
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(_factory);

        var resposta = await client.PostAsJsonAsync("/api/recorrencias", RecorrenciaHelper.Aluguel(categoria, new DateOnly(2025, 6, 22)));

        resposta.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("O primeiro lançamento pode ser de até 12 meses atrás.");
        (await RecorrenciaHelper.RecorrenciasAsync(client)).Should().BeEmpty();
    }

    [Fact]
    public async Task Atualizar_MantemAsTransacoesJaCriadas()
    {
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(_factory);
        var criada = await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 6, 10)));

        var resposta = await client.PutAsJsonAsync($"/api/recorrencias/{criada.Id}", new RecorrenciaAtualizarDTO
        {
            Descricao = "Aluguel",
            Valor = 1950m,
            CategoriaId = categoria,
            DiaDoMes = 15
        });

        resposta.StatusCode.Should().Be(HttpStatusCode.OK);
        (await RecorrenciaHelper.TransacoesAsync(client)).Should().ContainSingle().Which.Valor.Should().Be(1800m);
        var atual = (await RecorrenciaHelper.RecorrenciasAsync(client)).Single();
        atual.Valor.Should().Be(1950m);
        atual.ProximaData.Should().Be(new DateOnly(2026, 7, 15));
    }

    [Fact]
    public async Task PausarERetomar_MudamASituacao()
    {
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(_factory);
        var criada = await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 6, 10)));

        (await client.PatchAsync($"/api/recorrencias/{criada.Id}/pausar", null)).StatusCode.Should().Be(HttpStatusCode.OK);
        (await RecorrenciaHelper.RecorrenciasAsync(client)).Single().Situacao.Should().Be("pausada");

        (await client.PatchAsync($"/api/recorrencias/{criada.Id}/retomar", null)).StatusCode.Should().Be(HttpStatusCode.OK);
        (await RecorrenciaHelper.RecorrenciasAsync(client)).Single().Situacao.Should().Be("ativa");
    }

    [Fact]
    public async Task Excluir_MantemAsTransacoes()
    {
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(_factory);
        var criada = await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 4, 10)));

        (await client.DeleteAsync($"/api/recorrencias/{criada.Id}")).StatusCode.Should().Be(HttpStatusCode.NoContent);

        (await RecorrenciaHelper.RecorrenciasAsync(client)).Should().BeEmpty();
        (await RecorrenciaHelper.TransacoesAsync(client)).Should().HaveCount(3);
    }

    [Fact]
    public async Task Listar_AtivasPrimeiroPelaProximaData()
    {
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(_factory);
        async Task<int> Criar(int dia, DateOnly? fim = null) =>
            (await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 6, dia), mesFinal: fim))).Id;
        var encerrada = await Criar(1, new DateOnly(2026, 6, 1));
        var pausada = await Criar(2);
        var dia20 = await Criar(20);
        var dia5 = await Criar(5);
        await client.PatchAsync($"/api/recorrencias/{pausada}/pausar", null);

        var lista = await RecorrenciaHelper.RecorrenciasAsync(client);

        lista.Select(r => r.Id).Should().Equal(dia5, dia20, pausada, encerrada);
        lista.Select(r => r.Situacao).Should().Equal("ativa", "ativa", "pausada", "encerrada");
    }

    [Fact]
    public async Task CategoriaECartaoUsados_NaoSaoExcluidos()
    {
        var (client, categoria, cartao) = await RecorrenciaHelper.CriarContaAsync(_factory);
        // Ainda não lançou nada: quem segura a exclusão é a recorrência.
        await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 7, 10), cartao));

        var excluirCategoria = await client.DeleteAsync($"/api/categorias/{categoria}");
        var excluirCartao = await client.DeleteAsync($"/api/Cartao/{cartao}");

        excluirCategoria.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(excluirCategoria)).Should().StartWith("Há lançamentos recorrentes com esta categoria.");
        excluirCartao.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(excluirCartao)).Should().StartWith("Há lançamentos recorrentes com este cartão.");
    }

    [Fact]
    public async Task NoLimite_RecusaEExplica()
    {
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(_limiteBaixo);
        var futura = RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 7, 10));
        await RecorrenciaHelper.CriarAsync(client, futura);
        await RecorrenciaHelper.CriarAsync(client, futura);

        var resposta = await client.PostAsJsonAsync("/api/recorrencias", futura);

        resposta.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(resposta))
            .Should().Be("Você chegou ao limite de 2 lançamentos recorrentes. Exclua algum para criar outro.");
    }

    [Fact]
    public async Task Criar_PassandoDoLimiteDeTransacoes_NaoGravaNada()
    {
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(_limiteBaixo);

        var resposta = await client.PostAsJsonAsync("/api/recorrencias", RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 4, 10)));

        resposta.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await RecorrenciaHelper.RecorrenciasAsync(client)).Should().BeEmpty();
        (await RecorrenciaHelper.TransacoesAsync(client)).Should().BeEmpty();
        // Exatamente no limite ainda cabe.
        await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 5, 10)));
        (await RecorrenciaHelper.TransacoesAsync(client)).Should().HaveCount(2);
    }
}
