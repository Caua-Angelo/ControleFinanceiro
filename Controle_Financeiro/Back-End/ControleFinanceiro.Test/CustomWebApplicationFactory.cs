using ControleFinanceiro.Infraestructure.Data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    private readonly string _dbName = Guid.NewGuid().ToString();

    /// <summary>
    /// Os testes entram e cadastram muitas vezes do mesmo IP. Só os testes do limite usam os valores reais.
    /// </summary>
    protected virtual bool UsarLimitesReais => false;

    /// <summary>
    /// Os testes cadastram e entram em seguida. Só os testes da confirmação de e-mail a deixam ligada.
    /// </summary>
    protected virtual bool ExigirConfirmacaoEmail => false;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        // Os testes do lembrete chamam o serviço direto, com relógio próprio.
        builder.UseSetting("LembretesVencimento:Ligado", "false");

        if (!ExigirConfirmacaoEmail)
            builder.UseSetting("ConfirmacaoEmail:Obrigatoria", "false");

        if (!UsarLimitesReais)
        {
            builder.UseSetting("LimitesAcesso:LoginsPorIp", "100000");
            builder.UseSetting("LimitesAcesso:CadastrosPorIp", "100000");
            builder.UseSetting("LimitesAcesso:ConfirmacoesPorIpPorDia", "100000");
            builder.UseSetting("LimitesUso:RequisicoesPorMinuto", "100000");
            builder.UseSetting("LimitesUso:GravacoesPorMinuto", "100000");
        }

        builder.ConfigureAppConfiguration((context, config) =>
        {
            config.AddJsonFile("appsettings.Testing.json", optional: false);
        });

        builder.ConfigureServices(services =>
        {
            var descriptors = services.Where(d =>
                d.ServiceType == typeof(DbContextOptions<ApplicationDBContext>) ||
                d.ServiceType == typeof(DbContextOptions) ||
                d.ServiceType.FullName?.Contains("IDbContextOptionsConfiguration") == true
            ).ToList();

            foreach (var descriptor in descriptors)
                services.Remove(descriptor);

            services.AddDbContext<ApplicationDBContext>(options =>
                options.UseInMemoryDatabase(_dbName));
        });
    }
}