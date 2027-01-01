using ControleFinanceiro.API.Logging;
using ControleFinanceiro.API.Middlewares;
using ControleFinanceiro.API.Seguranca;
using ControleFinanceiro.API.Workers;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infra.Data.Services;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using Serilog;
using System.Text;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// A maior importação aceita, com 500 linhas, cabe com folga.
builder.WebHost.ConfigureKestrel(options => options.Limits.MaxRequestBodySize = 1024 * 1024);

builder.Services.AddDbContext<ApplicationDBContext>(options =>
    options.UsarPostgres(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
        // Sem isto, um JSON malformado devolve nomes de classes internas na resposta.
        options.AllowInputFormatterExceptionMessages = false;
    });


builder.Services.AddScoped<IUsuarioService, UsuarioService>();
builder.Services.AddScoped<ICategoriaService, CategoriaService>();
builder.Services.AddScoped<ITransacaoService, TransacaoService>();
builder.Services.AddScoped<ICartaoService, CartaoService>();

builder.Services.AddScoped<IUsuarioRepository, UsuarioRepository>();
builder.Services.AddScoped<ICategoriaRepository, CategoriaRepository>();
builder.Services.AddScoped<ITransacaoRepository, TransacaoRepository>();
builder.Services.AddScoped<ICartaoRepository, CartaoRepository>();

builder.Services.AddScoped<ICompraParceladaRepository, CompraParceladaRepository>();
builder.Services.AddScoped<ICompraParceladaService, CompraParceladaService>();

builder.Services.AddScoped<IRecorrenciaRepository, RecorrenciaRepository>();
builder.Services.AddScoped<IRecorrenciaService, RecorrenciaService>();
builder.Services.AddScoped<IOrcamentoRepository, OrcamentoRepository>();
builder.Services.AddScoped<IOrcamentoService, OrcamentoService>();
builder.Services.AddScoped<IMetaRepository, MetaRepository>();
builder.Services.AddScoped<IMetaService, MetaService>();
builder.Services.AddScoped<IPagamentoFaturaRepository, PagamentoFaturaRepository>();
builder.Services.AddScoped<IPagamentoFaturaService, PagamentoFaturaService>();
builder.Services.AddScoped<ILembreteVencimentoRepository, LembreteVencimentoRepository>();
builder.Services.AddScoped<ILembreteVencimentoService, LembreteVencimentoService>();

builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IJwtService, JwtService>();

// Login pelo Google. Sem as duas chaves, a rota responde que não está disponível.
builder.Services.AddSingleton<IGoogleCliente>(servicos => new GoogleCliente(
    GoogleCliente.CriarHttp(),
    builder.Configuration["Google:ClientId"],
    builder.Configuration["Google:ClientSecret"],
    servicos.GetRequiredService<ILogger<GoogleCliente>>()));
builder.Services.AddSingleton(new LoginGoogleOpcoes { Sites = ProtecoesHttp.SitesPermitidos(builder.Environment) });

// Recuperação de senha
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton(new RecuperacaoSenhaOpcoes
{
    FrontendBaseUrl = builder.Configuration["Frontend:BaseUrl"] ?? "http://localhost:5173",
});
builder.Services.AddScoped<ITokenRecuperacaoSenhaRepository, TokenRecuperacaoSenhaRepository>();
builder.Services.AddScoped<IRecuperacaoSenhaService, RecuperacaoSenhaService>();
builder.Services.AddSingleton<FilaEmail>();

// Confirmação de e-mail
var confirmacaoEmail = builder.Configuration.GetSection(ConfirmacaoEmailOpcoes.Secao).Get<ConfirmacaoEmailOpcoes>() ?? new ConfirmacaoEmailOpcoes();
builder.Services.AddSingleton(confirmacaoEmail);
builder.Services.AddScoped<ITokenConfirmacaoEmailRepository, TokenConfirmacaoEmailRepository>();
builder.Services.AddScoped<IConfirmacaoEmailService, ConfirmacaoEmailService>();

builder.Services.AddHostedService<ProcessadorEmail>();

// Página de contato. O limite é um só para a API inteira, porque conta as mensagens de todo mundo.
builder.Services.AddSingleton(builder.Configuration.GetSection(ContatoOpcoes.Secao).Get<ContatoOpcoes>() ?? new ContatoOpcoes());
builder.Services.AddSingleton<LimiteDeContato>();

// Preço atual dos ativos da bolsa. Um serviço só, para todas as contas usarem os mesmos preços guardados.
builder.Services.AddSingleton<IFonteDeCotacoes>(_ => new BrapiCliente(BrapiCliente.CriarHttp(), builder.Configuration["Brapi:Chave"]));
builder.Services.AddSingleton<ICotacaoService, CotacaoService>();

// Lembrete de vencimento das faturas
var lembretes = builder.Configuration.GetSection(LembreteVencimentoOpcoes.Secao).Get<LembreteVencimentoOpcoes>() ?? new LembreteVencimentoOpcoes();
lembretes.FrontendBaseUrl = builder.Configuration["Frontend:BaseUrl"] ?? lembretes.FrontendBaseUrl;
lembretes.ChaveDoLink = builder.Configuration["Jwt:Key"] ?? string.Empty;
// Fora de produção só envia se pedido, porque a API local pode apontar para o banco de produção
// e marcaria os lembretes como enviados sem mandar nada. Sem SMTP, também não há o que enviar.
lembretes.Ligado = LembreteVencimentoOpcoes.DeveLigar(
    builder.Environment.IsProduction(),
    builder.Configuration[$"{LembreteVencimentoOpcoes.Secao}:Ligado"],
    EmailSenderFactory.UsaSmtp(builder.Configuration));
builder.Services.AddSingleton(lembretes);
builder.Services.AddHostedService<LembreteVencimentoWorker>();
if (EmailSenderFactory.UsaSmtp(builder.Configuration))
    builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
else
    builder.Services.AddScoped<IEmailSender, LogEmailSender>();

builder.Services.AddSingleton(builder.Configuration.GetSection(LimitesUsoOpcoes.Secao).Get<LimitesUsoOpcoes>() ?? new LimitesUsoOpcoes());
builder.Services.AddLimitesAcesso(builder.Configuration);

// O Render usa a Cloudflare na frente da API, e ela manda o IP real em CF-Connecting-IP.
// X-Forwarded-For não serve: o visitante pode escrever o começo, e o fim é um IP interno do Render.
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor;
    options.ForwardedForHeaderName = "CF-Connecting-IP";
    options.ForwardLimit = 1;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

var jwtKey = builder.Configuration["Jwt:Key"]!;

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtKey))
        };
        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = VersaoSessaoJwt.ValidarAsync
        };
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.EnableAnnotations();

    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Digite apenas o token JWT"
    });

    c.AddSecurityRequirement(document => new OpenApiSecurityRequirement
    {
        [new OpenApiSecuritySchemeReference("Bearer", document)] = new List<string>()
    });
});


builder.Services.AddCors(options =>
{
    options.AddPolicy(ProtecoesHttp.PoliticaCors, policy =>
    {
        policy.WithOrigins(ProtecoesHttp.SitesPermitidos(builder.Environment))
              .AllowAnyHeader()
              .AllowAnyMethod()
              // Sem isto, o navegador pede permissão de novo antes de quase toda consulta. 2 horas é o máximo do Chrome.
              .SetPreflightMaxAge(TimeSpan.FromHours(2));
    });
});


Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Warning()
.MinimumLevel.Override("Startup.Database", Serilog.Events.LogEventLevel.Information)
    .WriteTo.Console(new Serilog.Formatting.Compact.CompactJsonFormatter())
       .WriteTo.File(
        new PrettyJsonFormatter(),
        Path.Combine("..", "..", "logs", "controle-financeiro-log-.txt"),
        rollingInterval: RollingInterval.Day,
        retainedFileCountLimit: 30)
    .CreateLogger();

builder.Host.UseSerilog();

var app = builder.Build();

if (app.Environment.IsProduction() && !confirmacaoEmail.Obrigatoria)
    Log.Warning("Confirmação de e-mail desligada: contas sem e-mail confirmado têm acesso normal.");

app.UseForwardedHeaders();

app.Use(async (context, next) =>
{
    context.Request.EnableBuffering();
    await next();
});
app.UseMiddleware<ExceptionMiddleware>();

if (!app.Environment.IsProduction())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Depois do Swagger, que precisa carregar os próprios scripts.
app.UseCabecalhosDeProtecao();

app.UseHttpsRedirection();

app.UseCors(ProtecoesHttp.PoliticaCors);

app.UseAuthentication();

// Depois da autenticação, porque o limite de uso é contado por conta.
app.UseRateLimiter();

app.UseAuthorization();

app.UseBloqueioEmailNaoConfirmado();

app.MapControllers();
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
    var logger = Log.ForContext("SourceContext", "Startup.Database");

    try
    {
        if (db.Database.CanConnect())
            logger.Information("Conexao com o banco de dados estabelecida com sucesso.");
        else
            logger.Warning("Nao foi poss vel conectar ao banco de dados.");
    }
    catch (Exception ex)
    {
        logger.Error(ex, "Erro ao conectar ao banco de dados.");
    }
}


app.Run();

public partial class Program { }
