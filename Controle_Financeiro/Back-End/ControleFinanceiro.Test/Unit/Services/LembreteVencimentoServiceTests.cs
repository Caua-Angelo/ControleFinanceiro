using ControleFinanceiro.Application.DTO.Recorrencia;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Test.Unit.Services;

public class LembreteVencimentoServiceTests : IDisposable
{
    private const string Chave = "chave-de-teste-com-tamanho-suficiente-para-o-hmac";

    // Sexta, 08/01/2027, meio-dia em Brasília. A fatura de janeiro do Nubank vence no domingo, 10, e se paga na segunda, 11.
    private readonly RelogioFixo _relogio = new(new DateTimeOffset(2027, 1, 8, 12, 0, 0, TimeSpan.FromHours(-3)));
    private readonly ApplicationDBContext _context;
    private readonly EmailSenderFalso _email = new();
    private readonly RecorrenciasFalsas _recorrencias = new();
    private readonly LembreteVencimentoOpcoes _opcoes = new() { FrontendBaseUrl = "https://site.test/", ChaveDoLink = Chave };
    private readonly ListaLogger<LembreteVencimentoService> _logger = new();
    private readonly Categoria _categoria = new("Mercado", FinalidadeCategoria.Despesa);

    public LembreteVencimentoServiceTests()
    {
        _context = new ApplicationDBContext(new DbContextOptionsBuilder<ApplicationDBContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        _context.Categoria.Add(_categoria);
        _context.SaveChanges();
    }

    public void Dispose() => _context.Dispose();

    private LembreteVencimentoService Servico() => new(
        new LembreteVencimentoRepository(_context),
        new UsuarioRepository(_context),
        _recorrencias,
        _email,
        _relogio,
        _opcoes,
        _logger);

    private Usuario Conta(string email, bool confirmada = true)
    {
        var usuario = new Usuario("Fulano", null, email, "hash");
        if (confirmada)
            usuario.ConfirmarEmail(new DateTime(2026, 12, 1, 0, 0, 0, DateTimeKind.Utc));
        _context.Usuario.Add(usuario);
        _context.SaveChanges();
        return usuario;
    }

    private Cartao Cartao(Usuario usuario, string nome = "Nubank", int fechamento = 3, int vencimento = 10)
    {
        var cartao = new Cartao(nome, "cartao-roxo", fechamento, vencimento, usuario);
        _context.Cartao.Add(cartao);
        _context.SaveChanges();
        return cartao;
    }

    private void Compra(Usuario usuario, Cartao cartao, decimal valor, DateOnly data)
    {
        _context.Transacao.Add(new Transacao("Compra", valor, TipoTransacao.Despesa, _categoria, usuario, data, cartao));
        _context.SaveChanges();
    }

    private void Devolucao(Usuario usuario, Cartao cartao, decimal valor, DateOnly data)
    {
        _context.Transacao.Add(new Transacao("Estorno", valor, TipoTransacao.Despesa, _categoria, usuario, data, cartao, devolucao: true));
        _context.SaveChanges();
    }

    private void Parcela(Usuario usuario, Cartao cartao, decimal valor, DateOnly vencimento)
    {
        // A segunda parcela fica para o mês seguinte e não entra nesta fatura.
        var compra = new CompraParcelada("Sofá", valor * 2, 2, vencimento.AddMonths(-1), cartao, _categoria, usuario);
        compra.AdicionarParcela(new Parcela(1, valor, vencimento, compra));
        compra.AdicionarParcela(new Parcela(2, valor, vencimento.AddMonths(1), compra));
        _context.CompraParcelada.Add(compra);
        _context.SaveChanges();
    }

    private void Pagamento(Usuario usuario, Cartao cartao, decimal valor)
    {
        _context.PagamentoFatura.Add(new PagamentoFatura(usuario.Id, cartao.Id, new DateOnly(2027, 1, 1), valor,
            new DateOnly(2027, 1, 5), new DateOnly(2027, 1, 8)));
        _context.SaveChanges();
    }

    private void IrPara(int dia, int hora = 12) =>
        _relogio.Agora = new DateTimeOffset(2027, 1, dia, hora, 0, 0, TimeSpan.FromHours(-3));

    [Fact]
    public async Task FaturaEmAberto_TresDiasAntes_EnviaComCartaoDataEValor()
    {
        var ana = Conta("ana@teste.local");
        var nubank = Cartao(ana);
        Compra(ana, nubank, 1000m, new DateOnly(2027, 1, 2));
        Parcela(ana, nubank, 500m, new DateOnly(2027, 1, 10));
        // Depois do fechamento: fica para fevereiro.
        Compra(ana, nubank, 70m, new DateOnly(2027, 1, 5));

        (await Servico().EnviarAsync()).Should().Be(1);

        var (destinatario, lembrete) = _email.Lembretes.Single();
        destinatario.Should().Be("ana@teste.local");
        lembrete.Pagamento.Should().Be(new DateOnly(2027, 1, 11));
        lembrete.Faturas.Should().Equal(new FaturaDoLembrete("Nubank", 1500m));
        lembrete.LinkCartoes.Should().Be("https://site.test/?aba=cartoes&fatura=2027-01");
        lembrete.LinkDesligar.Should().StartWith("https://site.test/desligar-lembrete#token=");
        CodigoDesligarLembrete.Ler(Uri.UnescapeDataString(lembrete.LinkDesligar.Split("#token=")[1]), Chave).Should().Be(ana.Id);
        _recorrencias.Lancadas.Should().Equal(ana.Id);
    }

    [Fact]
    public async Task Lembrete_LevaAMoedaDaConta()
    {
        var ana = Conta("ana@teste.local");
        ana.DefinirMoeda("EUR");
        _context.SaveChanges();
        var nubank = Cartao(ana);
        Compra(ana, nubank, 100m, new DateOnly(2027, 1, 2));

        (await Servico().EnviarAsync()).Should().Be(1);

        _email.Lembretes.Single().Lembrete.Moeda.Should().Be("EUR");
    }

    [Fact]
    public async Task MesmaFatura_NuncaRecebeDoisLembretes_MesmoComCompraNova()
    {
        var ana = Conta("ana@teste.local");
        var nubank = Cartao(ana);
        Compra(ana, nubank, 100m, new DateOnly(2027, 1, 2));

        await Servico().EnviarAsync();
        IrPara(8, 13);
        Compra(ana, nubank, 50m, new DateOnly(2027, 1, 3));
        (await Servico().EnviarAsync()).Should().Be(0);
        IrPara(11, 8);
        (await Servico().EnviarAsync()).Should().Be(0);

        _email.Lembretes.Should().ContainSingle();
    }

    [Fact]
    public async Task AntesDaJanela_NaoEnvia_EDepoisDoDiaDePagar_Tambem()
    {
        var ana = Conta("ana@teste.local");
        Compra(ana, Cartao(ana), 100m, new DateOnly(2027, 1, 2));

        IrPara(7);
        (await Servico().EnviarAsync()).Should().Be(0);
        IrPara(12);
        (await Servico().EnviarAsync()).Should().Be(0);

        _email.Lembretes.Should().BeEmpty();
    }

    [Fact]
    public async Task NaoSaiuNoDia_SaiDepois_AteODiaDePagar()
    {
        var ana = Conta("ana@teste.local");
        Compra(ana, Cartao(ana), 100m, new DateOnly(2027, 1, 2));

        IrPara(11, 20);
        (await Servico().EnviarAsync()).Should().Be(1);
    }

    [Fact]
    public async Task Estorno_DiminuiOValorDoLembrete()
    {
        var ana = Conta("ana@teste.local");
        var nubank = Cartao(ana);
        Compra(ana, nubank, 800m, new DateOnly(2027, 1, 2));
        Devolucao(ana, nubank, 120m, new DateOnly(2027, 1, 3));

        (await Servico().EnviarAsync()).Should().Be(1);

        _email.Lembretes.Single().Lembrete.Faturas.Should().Equal(new FaturaDoLembrete("Nubank", 680m));
    }

    [Fact]
    public async Task EstornoMaiorQueAFatura_NaoEnvia()
    {
        var ana = Conta("ana@teste.local");
        var nubank = Cartao(ana);
        Compra(ana, nubank, 50m, new DateOnly(2027, 1, 2));
        Devolucao(ana, nubank, 200m, new DateOnly(2027, 1, 3));

        (await Servico().EnviarAsync()).Should().Be(0);
    }

    [Fact]
    public async Task CreditoDaFaturaAnterior_DiminuiOValorDoLembrete()
    {
        var ana = Conta("ana@teste.local");
        var nubank = Cartao(ana);
        // Depois do fechamento de novembro: as duas caem na fatura de dezembro, que fica com R$ 150,00 de crédito.
        Compra(ana, nubank, 50m, new DateOnly(2026, 11, 20));
        Devolucao(ana, nubank, 200m, new DateOnly(2026, 11, 25));
        Compra(ana, nubank, 1000m, new DateOnly(2027, 1, 2));

        (await Servico().EnviarAsync()).Should().Be(1);

        _email.Lembretes.Single().Lembrete.Faturas.Should().Equal(new FaturaDoLembrete("Nubank", 850m));
    }

    [Fact]
    public async Task FaturaPagaAntecipada_NaoEnvia()
    {
        var ana = Conta("ana@teste.local");
        var nubank = Cartao(ana);
        Compra(ana, nubank, 100m, new DateOnly(2027, 1, 2));
        Pagamento(ana, nubank, 100m);

        (await Servico().EnviarAsync()).Should().Be(0);
    }

    [Fact]
    public async Task PagamentoParcial_LembraDoQueFalta()
    {
        var ana = Conta("ana@teste.local");
        var nubank = Cartao(ana);
        Compra(ana, nubank, 100m, new DateOnly(2027, 1, 2));
        Pagamento(ana, nubank, 30.5m);

        await Servico().EnviarAsync();

        _email.Lembretes.Single().Lembrete.Faturas.Single().Falta.Should().Be(69.5m);
    }

    [Fact]
    public async Task DoisCartoesNoMesmoDia_UmEmailSo()
    {
        var ana = Conta("ana@teste.local");
        var nubank = Cartao(ana);
        var inter = Cartao(ana, "Inter", 31, 11);
        Compra(ana, nubank, 100m, new DateOnly(2027, 1, 2));
        Compra(ana, inter, 20m, new DateOnly(2027, 1, 6));

        (await Servico().EnviarAsync()).Should().Be(1);

        _email.Lembretes.Single().Lembrete.Faturas.Should().Equal(
            new FaturaDoLembrete("Inter", 20m), new FaturaDoLembrete("Nubank", 100m));
        (await _context.LembreteEnviado.CountAsync()).Should().Be(2);
    }

    [Fact]
    public async Task SoParaContaConfirmadaEComOLembreteLigado()
    {
        var semConfirmar = Conta("sem@teste.local", confirmada: false);
        Compra(semConfirmar, Cartao(semConfirmar), 100m, new DateOnly(2027, 1, 2));
        var desligou = Conta("desligou@teste.local");
        Compra(desligou, Cartao(desligou), 100m, new DateOnly(2027, 1, 2));
        desligou.DefinirLembreteVencimento(false);
        _context.SaveChanges();

        (await Servico().EnviarAsync()).Should().Be(0);
    }

    [Fact]
    public async Task EnvioFalhou_SaiNaProximaConferencia()
    {
        var ana = Conta("ana@teste.local");
        Compra(ana, Cartao(ana), 100m, new DateOnly(2027, 1, 2));
        _email.FalharLembrete = true;

        (await Servico().EnviarAsync()).Should().Be(0);
        (await _context.LembreteEnviado.CountAsync()).Should().Be(0);
        _logger.Tudo.Should().Contain("Falha ao enviar o lembrete").And.NotContain("ana@teste.local");

        _email.FalharLembrete = false;
        IrPara(8, 13);
        (await Servico().EnviarAsync()).Should().Be(1);
    }

    [Fact]
    public async Task TetoDiario_OQuePassaFicaParaODiaSeguinte()
    {
        _opcoes.TetoDiario = 1;
        foreach (var email in new[] { "ana@teste.local", "bia@teste.local" })
        {
            var conta = Conta(email);
            Compra(conta, Cartao(conta), 100m, new DateOnly(2027, 1, 2));
        }

        (await Servico().EnviarAsync()).Should().Be(1);
        IrPara(8, 20);
        (await Servico().EnviarAsync()).Should().Be(0);
        IrPara(9, 8);
        (await Servico().EnviarAsync()).Should().Be(1);

        _email.Lembretes.Select(l => l.Destinatario).Should().BeEquivalentTo("ana@teste.local", "bia@teste.local");
    }

    [Fact]
    public async Task FaturaDoMesAnterior_EmpurradaParaEsteMes_TambemEntra()
    {
        // Fatura de dezembro do C6 vence em 31/12/2026 (quinta) e se paga no mesmo dia; em 30/12 está na janela.
        _relogio.Agora = new DateTimeOffset(2026, 12, 30, 12, 0, 0, TimeSpan.FromHours(-3));
        var ana = Conta("ana@teste.local");
        Compra(ana, Cartao(ana, "C6", 25, 31), 45m, new DateOnly(2026, 12, 10));

        (await Servico().EnviarAsync()).Should().Be(1);
        _email.Lembretes.Single().Lembrete.Pagamento.Should().Be(new DateOnly(2026, 12, 31));
    }

    [Fact]
    public async Task DesligarPeloLink_DesligaSoAContaDoCodigo()
    {
        var ana = Conta("ana@teste.local");
        var bia = Conta("bia@teste.local");

        await Servico().DesligarPeloLinkAsync(CodigoDesligarLembrete.Gerar(ana.Id, Chave));

        _context.ChangeTracker.Clear();
        (await _context.Usuario.SingleAsync(u => u.Id == ana.Id)).LembreteVencimento.Should().BeFalse();
        (await _context.Usuario.SingleAsync(u => u.Id == bia.Id)).LembreteVencimento.Should().BeTrue();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("abc")]
    [InlineData("1.assinaturaerrada")]
    public async Task DesligarPeloLink_CodigoInvalido_NaoMudaNada(string? codigo)
    {
        var ana = Conta("ana@teste.local");

        var acao = () => Servico().DesligarPeloLinkAsync(codigo);

        await acao.Should().ThrowAsync<DomainExceptionValidation>().WithMessage("Este link não vale*");
        (await _context.Usuario.SingleAsync(u => u.Id == ana.Id)).LembreteVencimento.Should().BeTrue();
    }

    [Fact]
    public async Task DesligarPeloLink_CodigoDeOutraConta_NaoServeParaEsta()
    {
        var ana = Conta("ana@teste.local");
        var bia = Conta("bia@teste.local");
        var codigoDaAna = CodigoDesligarLembrete.Gerar(ana.Id, Chave);
        var trocado = $"{bia.Id}.{codigoDaAna.Split('.')[1]}";

        var acao = () => Servico().DesligarPeloLinkAsync(trocado);

        await acao.Should().ThrowAsync<DomainExceptionValidation>();
        CodigoDesligarLembrete.Ler(codigoDaAna, "outra-chave").Should().BeNull();
    }

    private sealed class RecorrenciasFalsas : IRecorrenciaService
    {
        public List<int> Lancadas { get; } = new();

        public Task LancarVencidasAsync(int userId)
        {
            Lancadas.Add(userId);
            return Task.CompletedTask;
        }

        public Task<IEnumerable<RecorrenciaConsultarDTO>> ListarAsync(int userId) => throw new NotSupportedException();
        public Task<RecorrenciaConsultarDTO> CriarAsync(RecorrenciaCriarDTO dto, int userId) => throw new NotSupportedException();
        public Task<RecorrenciaConsultarDTO> AtualizarAsync(int id, RecorrenciaAtualizarDTO dto, int userId) => throw new NotSupportedException();
        public Task<RecorrenciaConsultarDTO> PausarAsync(int id, int userId) => throw new NotSupportedException();
        public Task<RecorrenciaConsultarDTO> RetomarAsync(int id, int userId) => throw new NotSupportedException();
        public Task ExcluirAsync(int id, int userId) => throw new NotSupportedException();
    }
}
