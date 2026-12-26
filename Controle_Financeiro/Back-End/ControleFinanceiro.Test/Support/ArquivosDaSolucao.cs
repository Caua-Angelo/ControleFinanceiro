namespace ControleFinanceiro.Test.Support;

/// <summary>Lê arquivos da pasta Back-End que não fazem parte do código compilado.</summary>
public static class ArquivosDaSolucao
{
    public static string Ler(params string[] caminho) => File.ReadAllText(Path.Combine([Pasta(), .. caminho]));

    private static string Pasta()
    {
        for (var pasta = new DirectoryInfo(AppContext.BaseDirectory); pasta is not null; pasta = pasta.Parent)
        {
            if (pasta.EnumerateFiles("*.sln").Any())
                return pasta.FullName;
        }

        throw new DirectoryNotFoundException("Pasta da solução não encontrada a partir da pasta dos testes.");
    }
}
