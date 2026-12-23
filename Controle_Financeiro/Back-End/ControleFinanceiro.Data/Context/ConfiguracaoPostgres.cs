using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infraestructure.Data;

public static class ConfiguracaoPostgres
{
    /// <summary>
    /// Liga o contexto ao Postgres. O Npgsql 11 passou a gerar SQL para o Postgres 16 ou mais novo;
    /// a versão fixada mantém o SQL compatível com um servidor mais antigo.
    /// </summary>
    public static DbContextOptionsBuilder UsarPostgres(this DbContextOptionsBuilder options, string? conexao) =>
        options.UseNpgsql(conexao, npgsql => npgsql.SetPostgresVersion(14, 0));
}
