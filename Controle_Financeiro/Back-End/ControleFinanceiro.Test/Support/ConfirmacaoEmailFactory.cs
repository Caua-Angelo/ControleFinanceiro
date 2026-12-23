using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Support;

/// <summary>
/// API de teste com a confirmação de e-mail no valor padrão (ligada) e um IEmailSender falso.
/// </summary>
public class ConfirmacaoEmailFactory : RecuperacaoSenhaFactory
{
    protected override bool ExigirConfirmacaoEmail => true;

    public async Task<T> NoBancoAsync<T>(Func<ApplicationDBContext, Task<T>> acao)
    {
        using var scope = Services.CreateScope();
        return await acao(scope.ServiceProvider.GetRequiredService<ApplicationDBContext>());
    }

    public Task<Usuario> UsuarioAsync(string email) =>
        NoBancoAsync(db => db.Usuario.AsNoTracking().SingleAsync(u => u.Email == email));
}
