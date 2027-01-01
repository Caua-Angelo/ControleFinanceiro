using System.Text.Json;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace ControleFinanceiro.Infra.Data.Services
{
    /// <summary>Login pelo Google com código de autorização e PKCE. Nenhuma chave de acesso do Google é guardada.</summary>
    public class GoogleCliente : IGoogleCliente
    {
        public const string EnderecoDoToken = "https://oauth2.googleapis.com/token";
        public const string EnderecoDasChaves = "https://www.googleapis.com/oauth2/v3/certs";
        private static readonly string[] Emissores = ["https://accounts.google.com", "accounts.google.com"];

        private readonly HttpClient _http;
        private readonly string? _clienteId;
        private readonly string? _segredo;
        private readonly ILogger<GoogleCliente> _logger;

        public GoogleCliente(HttpClient http, string? clienteId, string? segredo, ILogger<GoogleCliente> logger)
        {
            _http = http;
            _clienteId = clienteId?.Trim();
            _segredo = segredo?.Trim();
            _logger = logger;
        }

        public static HttpClient CriarHttp() => new(new SocketsHttpHandler { PooledConnectionLifetime = TimeSpan.FromMinutes(15) })
        {
            Timeout = TimeSpan.FromSeconds(15),
            MaxResponseContentBufferSize = 200_000,
        };

        public bool Configurado => !string.IsNullOrEmpty(_clienteId) && !string.IsNullOrEmpty(_segredo);

        public async Task<ContaGoogle?> IdentificarAsync(PedidoGoogle pedido, CancellationToken cancellationToken)
        {
            if (!Configurado)
                return null;

            try
            {
                var token = await TrocarCodigoAsync(pedido, cancellationToken);
                return token is null ? null : await LerIdentidadeAsync(token, pedido.Nonce, cancellationToken);
            }
            catch (Exception ex) when (ex is HttpRequestException or JsonException or ArgumentException
                || (ex is OperationCanceledException && !cancellationToken.IsCancellationRequested))
            {
                // Só o tipo: a mensagem poderia trazer pedaços da resposta.
                _logger.LogError("Falha ao falar com o Google no login: {Erro}", ex.GetType().Name);
                return null;
            }
        }

        private async Task<string?> TrocarCodigoAsync(PedidoGoogle pedido, CancellationToken cancellationToken)
        {
            using var formulario = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                ["grant_type"] = "authorization_code",
                ["code"] = pedido.Codigo,
                ["code_verifier"] = pedido.Verificador,
                ["redirect_uri"] = pedido.EnderecoDeVolta,
                ["client_id"] = _clienteId!,
                ["client_secret"] = _segredo!,
            });
            using var resposta = await _http.PostAsync(EnderecoDoToken, formulario, cancellationToken);
            if (!resposta.IsSuccessStatusCode)
            {
                _logger.LogWarning("O Google recusou o código do login: {Status}", (int)resposta.StatusCode);
                return null;
            }

            using var json = JsonDocument.Parse(await resposta.Content.ReadAsByteArrayAsync(cancellationToken));
            return json.RootElement.ValueKind == JsonValueKind.Object
                && json.RootElement.TryGetProperty("id_token", out var token) && token.ValueKind == JsonValueKind.String
                ? token.GetString()
                : null;
        }

        private async Task<ContaGoogle?> LerIdentidadeAsync(string token, string nonce, CancellationToken cancellationToken)
        {
            var chaves = new JsonWebKeySet(await _http.GetStringAsync(EnderecoDasChaves, cancellationToken));
            var resultado = await new JsonWebTokenHandler().ValidateTokenAsync(token, new TokenValidationParameters
            {
                ValidIssuers = Emissores,
                ValidAudience = _clienteId,
                IssuerSigningKeys = chaves.GetSigningKeys(),
                ValidAlgorithms = [SecurityAlgorithms.RsaSha256],
                ClockSkew = TimeSpan.FromMinutes(1),
            });

            var dados = resultado.Claims;
            if (!resultado.IsValid || string.IsNullOrEmpty(nonce) || Texto(dados, "nonce") != nonce)
            {
                _logger.LogWarning("Identidade do Google recusada: {Motivo}", resultado.Exception?.GetType().Name ?? "nonce");
                return null;
            }

            var id = Texto(dados, "sub");
            var email = Usuario.NormalizarEmail(Texto(dados, "email"));
            if (string.IsNullOrEmpty(id) || email.Length == 0 || !Verdadeiro(dados, "email_verified"))
            {
                _logger.LogWarning("Identidade do Google recusada: sem e-mail verificado.");
                return null;
            }

            var garantido = email.EndsWith("@gmail.com", StringComparison.Ordinal) || !string.IsNullOrEmpty(Texto(dados, "hd"));
            return new ContaGoogle(id, email, Texto(dados, "name"), garantido);
        }

        private static string? Texto(IDictionary<string, object> dados, string campo) =>
            dados.TryGetValue(campo, out var valor) ? valor as string : null;

        private static bool Verdadeiro(IDictionary<string, object> dados, string campo) =>
            dados.TryGetValue(campo, out var valor) && (valor is true || valor is "true");
    }
}
