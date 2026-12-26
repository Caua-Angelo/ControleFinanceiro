namespace ControleFinanceiro.API.Seguranca;

/// <summary>Cabeçalhos de proteção da API e sites que podem chamá-la pelo navegador.</summary>
public static class ProtecoesHttp
{
    public const string PoliticaCors = "AllowFrontend";

    // O segundo é o endereço antigo, que continua valendo para quem ainda o usa.
    private static readonly string[] SitesEmProducao = ["https://octapod.com.br", "https://controle-financeiro-theta-sooty.vercel.app"];
    private static readonly string[] SitesLocais = ["http://localhost:5173", "http://localhost:5174"];

    public static string[] SitesPermitidos(IHostEnvironment ambiente) =>
        ambiente.IsProduction() ? SitesEmProducao : [.. SitesEmProducao, .. SitesLocais];

    public static IApplicationBuilder UseCabecalhosDeProtecao(this IApplicationBuilder app) =>
        app.Use((context, next) =>
        {
            var cabecalhos = context.Response.Headers;
            // A API só devolve JSON: nada dela deve ser aberto como página, guardado em cache ou ter o tipo adivinhado.
            cabecalhos.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
            cabecalhos.XContentTypeOptions = "nosniff";
            cabecalhos["Referrer-Policy"] = "no-referrer";
            cabecalhos.CacheControl = "no-store";
            // O navegador ignora este cabeçalho em http, então ele não atrapalha o uso local.
            cabecalhos.StrictTransportSecurity = "max-age=31536000";
            return next(context);
        });
}
