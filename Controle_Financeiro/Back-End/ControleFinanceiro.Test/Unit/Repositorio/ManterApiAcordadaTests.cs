using System.Text.RegularExpressions;
using ControleFinanceiro.Test.Support;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Repositorio;

/// <summary>O script roda à mão no Supabase, com extensões que o Postgres dos testes não tem.</summary>
public class ManterApiAcordadaTests
{
    private const int MinutosAteORenderDesligar = 15;

    private static readonly string Script =
        ArquivosDaSolucao.Ler("ControleFinanceiro.Data", "Migrations", "Scripts", "ManterApiAcordada.sql");

    [Fact]
    public void Script_ChamaAVerificacaoAntesDeORenderDesligar()
    {
        var agendamento = Regex.Match(Script,
            @"cron\.schedule\(\s*'manter-api-acordada',\s*'\*/(\d+) \* \* \* \*',\s*\$\$(.+?)\$\$", RegexOptions.Singleline);

        agendamento.Success.Should().BeTrue();
        int.Parse(agendamento.Groups[1].Value).Should().BeLessThan(MinutosAteORenderDesligar);
        agendamento.Groups[2].Value.Should()
            .Contain("https://controle-financeiro-api-vspa.onrender.com/api/saude")
            .And.Contain("timeout_milliseconds := 60000");
    }

    [Fact]
    public void Script_LimpaOHistoricoEDizComoDesligar()
    {
        Script.Should().Contain("DELETE FROM cron.job_run_details");
        Regex.Matches(Script, @"cron\.schedule\(\s*'([^']+)'").Select(m => m.Groups[1].Value)
            .Should().OnlyContain(nome => Script.Contains($"cron.unschedule('{nome}')"));
    }
}
