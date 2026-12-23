using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Application.DTO.Recorrencia;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Test.Integration.Controllers;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Support;

/// <summary>API com relógio fixo, para escolher o dia em que cada pedido chega.</summary>
public class RecorrenciasFactory : CustomWebApplicationFactory
{
    /// <summary>Meio-dia de 23/06/2026 em Brasília. No passado, porque a transação não aceita data futura.</summary>
    public static readonly DateTimeOffset Inicio = new(2026, 6, 23, 15, 0, 0, TimeSpan.Zero);

    public RelogioFixo Relogio { get; } = new(Inicio);

    protected virtual string Limite => "100";
    protected virtual string LimiteTransacoes => "10000";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        base.ConfigureWebHost(builder);
        builder.UseSetting("LimitesUso:Recorrencias", Limite);
        builder.UseSetting("LimitesUso:Transacoes", LimiteTransacoes);
        // Só o serviço das recorrências usa o relógio fixo; o login continua com a hora real.
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<IRecorrenciaService>();
            services.AddScoped<IRecorrenciaService>(sp =>
                ActivatorUtilities.CreateInstance<RecorrenciaService>(sp, (TimeProvider)Relogio));
        });
    }
}

public sealed class RecorrenciasComLimiteBaixoFactory : RecorrenciasFactory
{
    protected override string Limite => "2";
    protected override string LimiteTransacoes => "2";
}

internal static class RecorrenciaHelper
{
    public static async Task<(HttpClient Client, int CategoriaId, int CartaoId)> CriarContaAsync(CustomWebApplicationFactory factory)
    {
        var conta = await LimiteUsoHelper.CriarContaAsync(factory, "203.0.113.200");
        var categoria = await (await LimiteUsoHelper.CriarCategoriaAsync(conta.Client, "Moradia")).Content.ReadFromJsonAsync<CategoriaConsultarDTO>();
        var cartao = await (await conta.Client.PostAsJsonAsync("/api/Cartao", new CartaoIncluirDTO
        {
            Nome = "Nubank",
            Imagem = "cartao-roxo",
            DiaFechamento = 10,
            DiaVencimento = 17
        })).Content.ReadFromJsonAsync<CartaoConsultarDTO>();
        return (conta.Client, categoria!.Id, cartao!.Id);
    }

    public static RecorrenciaCriarDTO Aluguel(int categoriaId, DateOnly data, int? cartaoId = null, DateOnly? mesFinal = null) => new()
    {
        Descricao = "Aluguel",
        Valor = 1800m,
        Tipo = TipoTransacao.Despesa,
        CategoriaId = categoriaId,
        CartaoId = cartaoId,
        Data = data,
        MesFinal = mesFinal
    };

    public static async Task<RecorrenciaConsultarDTO> CriarAsync(HttpClient client, RecorrenciaCriarDTO dto)
    {
        var resposta = await client.PostAsJsonAsync("/api/recorrencias", dto);
        resposta.StatusCode.Should().Be(HttpStatusCode.Created);
        return (await resposta.Content.ReadFromJsonAsync<RecorrenciaConsultarDTO>())!;
    }

    public static async Task<List<TransacaoConsultarDTO>> TransacoesAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<TransacaoConsultarDTO>>("/api/transacoes"))!.OrderBy(t => t.Data).ToList();

    public static async Task<List<RecorrenciaConsultarDTO>> RecorrenciasAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<RecorrenciaConsultarDTO>>("/api/recorrencias"))!;
}
