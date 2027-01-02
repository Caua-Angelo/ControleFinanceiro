using FluentAssertions;
using YamlDotNet.Serialization;
using YamlDotNet.Serialization.NamingConventions;

namespace ControleFinanceiro.Test.Unit.Repositorio;

/// <summary>
/// Lê o .github/dependabot.yml de verdade e compara com os projetos que existem no disco.
/// </summary>
public class DependabotConfigTests
{
    private static readonly string[] PastasIgnoradas = ["node_modules", "bin", "obj", "dist"];
    private static readonly string Raiz = EncontrarRaiz();

    [Fact]
    public void Config_UsaVersao2ECobreSomenteOsEcossistemasPrevistos()
    {
        var config = LerConfig();

        config.Version.Should().Be(2);
        config.Updates.Select(u => u.PackageEcosystem)
            .Should().BeEquivalentTo("nuget", "npm", "github-actions");
    }

    [Fact]
    public void Nuget_CobreTodosOsProjetosDoRepositorio()
    {
        var pastas = Pastas("nuget");
        var projetos = PastasCom("*.csproj");

        projetos.Should().NotBeEmpty();
        projetos.Where(p => !pastas.Any(c => p == c || p.StartsWith(c.TrimEnd('/') + "/")))
            .Should().BeEmpty("todo .csproj precisa estar dentro de uma pasta verificada pelo Dependabot");
        pastas.Should().OnlyContain(p => Directory.EnumerateFiles(NoDisco(p), "*.sln").Any(),
            "a pasta do NuGet precisa ter a solução");
    }

    [Fact]
    public void Npm_CobreTodasAsPastasComPackageJson()
    {
        // No npm cada pasta precisa ser listada: o Dependabot não procura nas subpastas.
        Pastas("npm").Should().BeEquivalentTo(PastasCom("package.json"));
    }

    [Fact]
    public void GithubActions_ApontaParaARaiz()
    {
        Pastas("github-actions").Should().Equal("/");
    }

    [Fact]
    public void TodasAsEntradas_VerificamUmaVezPorSemana()
    {
        LerConfig().Updates.Should().OnlyContain(u => u.Schedule.Interval == "weekly");
    }

    [Fact]
    public void GruposDeRotina_JuntamSomenteMinorEPatch()
    {
        foreach (var entrada in LerConfig().Updates)
        {
            var rotina = entrada.Groups.Values.Where(g => g.AppliesTo != "security-updates").ToList();

            rotina.Should().ContainSingle($"{entrada.PackageEcosystem} precisa de um grupo de rotina");
            rotina[0].Patterns.Should().Equal("*");
            rotina[0].UpdateTypes.Should().BeEquivalentTo("minor", "patch");
        }
    }

    [Theory]
    [InlineData("nuget")]
    [InlineData("npm")]
    public void CorrecoesDeSeguranca_TemGrupoProprio(string ecossistema)
    {
        EntradaDe(ecossistema).Groups.Values
            .Should().ContainSingle(g => g.AppliesTo == "security-updates")
            .Which.Patterns.Should().Equal("*");
    }

    [Fact]
    public void VersoesMajorIgnoradas_SaoSoAsQueOProjetoAindaNaoPodeUsar()
    {
        var ignoradas = LerConfig().Updates.SelectMany(u => u.Ignore).ToList();

        ignoradas.Select(i => i.DependencyName).Should().BeEquivalentTo("eslint", "@eslint/js", "@types/node");
        // Minor, patch e correções de segurança continuam chegando.
        ignoradas.Should().OnlyContain(i => i.UpdateTypes.SequenceEqual(new[] { "version-update:semver-major" }));
    }

    private static Config LerConfig()
    {
        var arquivo = Path.Combine(Raiz, ".github", "dependabot.yml");
        File.Exists(arquivo).Should().BeTrue("o Dependabot só lê .github/dependabot.yml na raiz do repositório");

        return new DeserializerBuilder()
            .WithNamingConvention(HyphenatedNamingConvention.Instance)
            .IgnoreUnmatchedProperties()
            .Build()
            .Deserialize<Config>(File.ReadAllText(arquivo));
    }

    private static Entrada EntradaDe(string ecossistema) =>
        LerConfig().Updates.Single(u => u.PackageEcosystem == ecossistema);

    private static List<string> Pastas(string ecossistema)
    {
        var entrada = EntradaDe(ecossistema);
        return entrada.Directory is null ? entrada.Directories : [entrada.Directory, .. entrada.Directories];
    }

    private static string NoDisco(string pasta) => Path.Combine(Raiz, pasta.TrimStart('/'));

    private static List<string> PastasCom(string padrao) =>
        Percorrer(Raiz)
            .Where(p => Directory.EnumerateFiles(p, padrao).Any())
            .Select(p => "/" + Path.GetRelativePath(Raiz, p).Replace('\\', '/'))
            .ToList();

    private static IEnumerable<string> Percorrer(string pasta)
    {
        yield return pasta;

        foreach (var filha in Directory.EnumerateDirectories(pasta))
        {
            var nome = Path.GetFileName(filha);
            if (nome.StartsWith('.') || PastasIgnoradas.Contains(nome))
                continue;

            foreach (var item in Percorrer(filha))
                yield return item;
        }
    }

    private static string EncontrarRaiz()
    {
        for (var pasta = new DirectoryInfo(AppContext.BaseDirectory); pasta is not null; pasta = pasta.Parent)
        {
            if (Directory.Exists(Path.Combine(pasta.FullName, ".github", "workflows")))
                return pasta.FullName;
        }

        throw new DirectoryNotFoundException("Raiz do repositório não encontrada a partir da pasta dos testes.");
    }

    private sealed class Config
    {
        public int Version { get; set; }
        public List<Entrada> Updates { get; set; } = [];
    }

    private sealed class Entrada
    {
        public string PackageEcosystem { get; set; } = "";
        public string? Directory { get; set; }
        public List<string> Directories { get; set; } = [];
        public Agenda Schedule { get; set; } = new();
        public Dictionary<string, Grupo> Groups { get; set; } = [];
        public List<Ignorada> Ignore { get; set; } = [];
    }

    private sealed class Ignorada
    {
        public string DependencyName { get; set; } = "";
        public List<string> UpdateTypes { get; set; } = [];
    }

    private sealed class Agenda
    {
        public string Interval { get; set; } = "";
    }

    private sealed class Grupo
    {
        public string? AppliesTo { get; set; }
        public List<string> Patterns { get; set; } = [];
        public List<string> UpdateTypes { get; set; } = [];
    }
}
