using System.Text;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;

namespace ControleFinanceiro.Test.Unit.Services;

public class CotacaoServiceTests
{
    private sealed class FonteFalsa : IFonteDeCotacoes
    {
        public int Buscas;
        public int BuscasDeLogo;
        public decimal Preco = 10m;
        public bool Falhar;
        public TaskCompletionSource? Segurar;

        public async Task<IReadOnlyCollection<AtivoCotado>> BuscarAsync(CancellationToken cancellationToken)
        {
            Interlocked.Increment(ref Buscas);
            if (Segurar != null) await Segurar.Task;
            return Falhar ? throw new HttpRequestException("fora do ar") : [new("PETR4", Preco, true), new("MXRF11", 9m, false)];
        }

        public Task<byte[]?> BuscarLogoAsync(string codigo, CancellationToken cancellationToken)
        {
            BuscasDeLogo++;
            return Falhar ? throw new HttpRequestException("fora do ar") : Task.FromResult<byte[]?>(Encoding.UTF8.GetBytes("<svg/>"));
        }
    }

    /// <summary>Horário de Brasília. 04/01/2027 é uma segunda-feira.</summary>
    private static DateTimeOffset Em(int dia, int hora, int minuto = 0) => new(2027, 1, dia, hora, minuto, 0, TimeSpan.FromHours(-3));

    private readonly FonteFalsa _fonte = new();
    private readonly RelogioFixo _relogio = new(Em(4, 11));
    private readonly CotacaoService _servico;

    public CotacaoServiceTests() => _servico = new CotacaoService(_fonte, _relogio, NullLogger<CotacaoService>.Instance);

    [Fact]
    public async Task NoPregao_BuscaUmaVezACada30Minutos()
    {
        var primeira = await _servico.ListarAsync();
        primeira.Precos["PETR4"].Should().Be(10m);
        primeira.BuscadosEm.Should().Be(Em(4, 11));
        primeira.SemLogo.Should().Equal("MXRF11");

        _relogio.Avancar(TimeSpan.FromMinutes(29));
        await _servico.ListarAsync();
        _fonte.Buscas.Should().Be(1);

        _fonte.Preco = 11m;
        _relogio.Avancar(TimeSpan.FromMinutes(1));
        (await _servico.ListarAsync()).Precos["PETR4"].Should().Be(11m);
        _fonte.Buscas.Should().Be(2);
    }

    public static TheoryData<DateTimeOffset, DateTimeOffset> Validades => new()
    {
        { Em(4, 10), Em(4, 10, 30) },
        { Em(4, 18, 15), Em(4, 18, 45) },
        // Antes de abrir, depois de fechar e no fim de semana, até a próxima abertura.
        { Em(4, 9), Em(4, 10) },
        { Em(4, 18, 30), Em(5, 10) },
        { Em(4, 23), Em(5, 10) },
        { Em(8, 19), Em(11, 10) },
        { Em(9, 12), Em(11, 10) },
    };

    [Theory]
    [MemberData(nameof(Validades))]
    public void Validade_SegueOPregao(DateTimeOffset busca, DateTimeOffset esperada) =>
        CotacaoService.ValidadeDe(busca.ToUniversalTime()).Should().Be(esperada);

    [Fact]
    public async Task QuandoAFonteCai_MantemOsUltimosPrecosEEspera5Minutos()
    {
        await _servico.ListarAsync();
        _fonte.Falhar = true;
        _relogio.Avancar(TimeSpan.FromMinutes(30));

        var guardada = await _servico.ListarAsync();
        guardada.Precos["PETR4"].Should().Be(10m);
        guardada.BuscadosEm.Should().Be(Em(4, 11));
        await _servico.ListarAsync();
        _fonte.Buscas.Should().Be(2);

        _fonte.Falhar = false;
        _relogio.Avancar(TimeSpan.FromMinutes(5));
        (await _servico.ListarAsync()).BuscadosEm.Should().Be(_relogio.Agora);
    }

    [Fact]
    public async Task SemNenhumPrecoGuardado_DevolveVazio()
    {
        _fonte.Falhar = true;

        var cotacoes = await _servico.ListarAsync();

        cotacoes.Precos.Should().BeEmpty();
        cotacoes.BuscadosEm.Should().BeNull();
    }

    [Fact]
    public async Task PedidosAoMesmoTempo_FazemUmaBuscaSo()
    {
        _fonte.Segurar = new TaskCompletionSource();
        var pedidos = Enumerable.Range(0, 5).Select(_ => _servico.ListarAsync()).ToList();
        _fonte.Segurar.SetResult();

        (await Task.WhenAll(pedidos)).Should().OnlyContain(c => c.Precos.Count == 2);
        _fonte.Buscas.Should().Be(1);
    }

    [Fact]
    public async Task Logo_BuscaUmaVezESoDeAtivoDaListaComLogo()
    {
        (await _servico.ObterLogoAsync("XXXX3")).Should().BeNull();
        (await _servico.ObterLogoAsync("MXRF11")).Should().BeNull();
        _fonte.BuscasDeLogo.Should().Be(0);

        (await _servico.ObterLogoAsync("PETR4")).Should().NotBeNull();
        (await _servico.ObterLogoAsync("PETR4")).Should().NotBeNull();
        _fonte.BuscasDeLogo.Should().Be(1);
    }

    [Fact]
    public async Task Logo_QueFalha_TentaDeNovoDepois()
    {
        await _servico.ListarAsync();
        _fonte.Falhar = true;
        (await _servico.ObterLogoAsync("PETR4")).Should().BeNull();

        _fonte.Falhar = false;
        (await _servico.ObterLogoAsync("PETR4")).Should().NotBeNull();
    }
}
