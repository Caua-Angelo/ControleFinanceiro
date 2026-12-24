using System.Text.RegularExpressions;
using System.Xml.Linq;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Repositorio;

/// <summary>
/// Mantém fora do back-end os pacotes que não são usados e a versão vulnerável que chega por dependência indireta.
/// </summary>
public class PacotesDoBackEndTests
{
    [Fact]
    public void Projetos_NaoReferenciamSqlServerNemMySql()
    {
        var projetos = Directory.EnumerateFiles(PastaDaSolucao(), "*.csproj", SearchOption.AllDirectories).ToList();

        projetos.Should().NotBeEmpty();
        projetos.SelectMany(p => XDocument.Load(p).Descendants("PackageReference")
                .Select(r => $"{Path.GetFileName(p)}: {r.Attribute("Include")?.Value}"))
            .Where(r => r.Contains("SqlServer", StringComparison.OrdinalIgnoreCase)
                     || r.Contains("SqlClient", StringComparison.OrdinalIgnoreCase)
                     || r.Contains("MySql", StringComparison.OrdinalIgnoreCase))
            .Should().BeEmpty("o projeto só usa o Postgres");
    }

    [Fact]
    public void Projetos_NaoReferenciamMediatR()
    {
        Directory.EnumerateFiles(PastaDaSolucao(), "*.csproj", SearchOption.AllDirectories)
            .SelectMany(p => XDocument.Load(p).Descendants("PackageReference")
                .Select(r => $"{Path.GetFileName(p)}: {r.Attribute("Include")?.Value}"))
            .Where(r => r.Contains("MediatR", StringComparison.OrdinalIgnoreCase))
            .Should().BeEmpty("nenhum código do projeto usa o MediatR");
    }

    [Fact]
    public void Projetos_NaoReferenciamAutoMapper()
    {
        Directory.EnumerateFiles(PastaDaSolucao(), "*.csproj", SearchOption.AllDirectories)
            .SelectMany(p => XDocument.Load(p).Descendants("PackageReference")
                .Select(r => $"{Path.GetFileName(p)}: {r.Attribute("Include")?.Value}"))
            .Where(r => r.Contains("AutoMapper", StringComparison.OrdinalIgnoreCase))
            .Should().BeEmpty("a licença pede uma chave renovada todo ano, e o projeto tem mapeamento próprio");
    }

    [Fact]
    public void PacotesDeTeste_FicamSoNoProjetoDeTestes()
    {
        // O FluentAssertions 8.12.1 quebrou a publicação no Render: ele roda um passo no build que falha dentro do Docker.
        string[] pacotesDeTeste = ["FluentAssertions", "xunit", "coverlet", "Microsoft.NET.Test.Sdk", "Mvc.Testing"];

        Directory.EnumerateFiles(PastaDaSolucao(), "*.csproj", SearchOption.AllDirectories)
            .Where(p => Path.GetFileName(p) != "ControleFinanceiro.Test.csproj")
            .SelectMany(p => XDocument.Load(p).Descendants("PackageReference")
                .Select(r => $"{Path.GetFileName(p)}: {r.Attribute("Include")?.Value}"))
            .Where(r => pacotesDeTeste.Any(t => r.Contains(t, StringComparison.OrdinalIgnoreCase)))
            .Should().BeEmpty("a API publicada não precisa deles");
    }

    [Theory]
    [InlineData("Microsoft.Data.SqlClient.dll")]
    [InlineData("Microsoft.EntityFrameworkCore.SqlServer.dll")]
    [InlineData("MySql.Data.dll")]
    public void Saida_NaoTrazOsProvedoresPorDependenciaIndireta(string biblioteca)
    {
        File.Exists(Path.Combine(AppContext.BaseDirectory, biblioteca)).Should().BeFalse();
    }

    [Fact]
    public void Saida_UsaVersaoCorrigidaDoBclCryptography()
    {
        // GHSA-jhxf-6qff-p2jg atinge da 10.0.0 até a 10.0.15.
        var dependencias = File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "ControleFinanceiro.Test.deps.json"));
        var versoes = Regex.Matches(dependencias, @"""Microsoft\.Bcl\.Cryptography/([\d.]+)""")
            .Select(m => Version.Parse(m.Groups[1].Value))
            .ToList();

        versoes.Should().NotBeEmpty();
        versoes.Should().OnlyContain(v => v >= new Version(10, 0, 16));
    }

    private static string PastaDaSolucao()
    {
        for (var pasta = new DirectoryInfo(AppContext.BaseDirectory); pasta is not null; pasta = pasta.Parent)
        {
            if (pasta.EnumerateFiles("*.sln").Any())
                return pasta.FullName;
        }

        throw new DirectoryNotFoundException("Pasta da solução não encontrada a partir da pasta dos testes.");
    }
}
