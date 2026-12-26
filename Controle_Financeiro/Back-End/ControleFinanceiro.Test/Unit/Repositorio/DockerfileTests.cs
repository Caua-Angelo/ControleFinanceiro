using ControleFinanceiro.Test.Support;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Repositorio;

public class DockerfileTests
{
    /// <summary>Sem isto, a API volta a compilar o próprio código cada vez que liga no Render.</summary>
    [Fact]
    public void Imagem_LevaOCodigoJaCompilado()
    {
        var publicacao = ArquivosDaSolucao.Ler("ControleFinanceiro.API", "Dockerfile")
            .Split('\n')
            .Single(linha => linha.StartsWith("RUN dotnet publish"));

        publicacao.Should().Contain("/p:PublishReadyToRun=true").And.Contain("-r linux-x64");
    }
}
