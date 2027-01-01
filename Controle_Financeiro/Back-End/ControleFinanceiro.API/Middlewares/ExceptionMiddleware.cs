// API/Middlewares/ExceptionMiddleware.cs
using ControleFinanceiro.Domain.Validation;
using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace ControleFinanceiro.API.Middlewares
{
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionMiddleware> _logger;

        public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (DomainExceptionValidation ex)
            {
                _logger.LogWarning("Erro de validação {@Log}", new
                {
                    tipo = "ErroDominio",
                    rota = $"{context.Request.Method} {context.Request.Path}",
                    body = await LerCorpoAsync(context.Request),
                    erro = ex.Message,
                    timestamp = DateTime.UtcNow
                });
                await HandleExceptionAsync(context, HttpStatusCode.BadRequest, ex.Message);
            }
            catch (NaoEncontradoException ex)
            {
                _logger.LogWarning("Recurso não encontrado {@Log}", new
                {
                    tipo = "NaoEncontrado",
                    rota = $"{context.Request.Method} {context.Request.Path}",
                    body = await LerCorpoAsync(context.Request),
                    erro = ex.Message,
                    timestamp = DateTime.UtcNow
                });
                await HandleExceptionAsync(context, HttpStatusCode.NotFound, ex.Message);
            }
            catch (ForbiddenException ex)
            {
                _logger.LogWarning("Acesso proibido {@Log}", new
                {
                    tipo = "Forbidden",
                    rota = $"{context.Request.Method} {context.Request.Path}",
                    body = await LerCorpoAsync(context.Request),
                    erro = ex.Message,
                    timestamp = DateTime.UtcNow
                });

                await HandleExceptionAsync(context, HttpStatusCode.Forbidden, ex.Message);
            }
            catch (NaoAutorizadoException ex)
            {
                _logger.LogWarning("Acesso não autorizado {@Log}", new
                {
                    tipo = "AcessoNaoAutorizado",
                    rota = $"{context.Request.Method} {context.Request.Path}",
                    body = await LerCorpoAsync(context.Request),
                    erro = ex.Message,
                    timestamp = DateTime.UtcNow
                });
                await HandleExceptionAsync(context, HttpStatusCode.Unauthorized, ex.Message);
            }
            catch (DadoInvalidoException ex)
            {
                _logger.LogWarning("Erro de validação {@Log}", new
                {
                    tipo = "ErroValidacao",
                    rota = $"{context.Request.Method} {context.Request.Path}",
                    body = await LerCorpoAsync(context.Request),
                    erro = ex.Message,
                    timestamp = DateTime.UtcNow
                });

                await HandleExceptionAsync(
                    context,
                    HttpStatusCode.BadRequest,
                    ex.Message);
            }
            catch (OperacaoInvalidaException ex)
            {
                _logger.LogWarning("Operação inválida {@Log}", new
                {
                    tipo = "OperacaoInvalida",
                    rota = $"{context.Request.Method} {context.Request.Path}",
                    body = await LerCorpoAsync(context.Request),
                    erro = ex.Message,
                    timestamp = DateTime.UtcNow
                });
                await HandleExceptionAsync(context, HttpStatusCode.Conflict, ex.Message);
            }
            catch (BadHttpRequestException ex) when (ex.StatusCode == StatusCodes.Status413PayloadTooLarge)
            {
                _logger.LogWarning("Pedido grande demais {@Log}", new
                {
                    tipo = "PedidoGrandeDemais",
                    rota = $"{context.Request.Method} {context.Request.Path}",
                    erro = ex.Message,
                    timestamp = DateTime.UtcNow
                });
                await HandleExceptionAsync(context, HttpStatusCode.RequestEntityTooLarge, "O pedido é grande demais. Envie menos itens de cada vez.");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erro interno {@Log}", new
                {
                    tipo = "ErroInterno",
                    rota = $"{context.Request.Method} {context.Request.Path}",
                    body = await LerCorpoAsync(context.Request),
                    erro = ex.Message,
                    timestamp = DateTime.UtcNow
                });
                await HandleExceptionAsync(context, HttpStatusCode.InternalServerError, "Algo deu errado do nosso lado. Tente de novo em alguns minutos.");
            }
        }

        private static readonly HashSet<string> CamposSensiveis = new(StringComparer.OrdinalIgnoreCase)
        {
            "senha", "senhaAtual", "novaSenha", "confirmacaoSenha", "token", "email", "novoEmail", "hashSenha",
            "codigo", "verificador", "nonce", "mensagem",
        };

        private const int MaximoNoLog = 16 * 1024;

        private static async Task<string> LerCorpoAsync(HttpRequest pedido)
        {
            if (pedido.ContentLength > MaximoNoLog)
                return $"[corpo com {pedido.ContentLength} bytes]";

            try
            {
                pedido.Body.Position = 0;
                var bytes = new byte[MaximoNoLog + 1];
                var lidos = await pedido.Body.ReadAtLeastAsync(bytes, bytes.Length, throwOnEndOfStream: false);
                return lidos > MaximoNoLog
                    ? $"[corpo com mais de {MaximoNoLog} bytes]"
                    : DeserializarBody(Encoding.UTF8.GetString(bytes, 0, lidos));
            }
            catch (Exception ex) when (ex is IOException or OperationCanceledException)
            {
                // Quem pediu já desconectou: a falha de leitura não pode esconder o erro original.
                return "[corpo não lido]";
            }
        }

        /// <summary>
        /// Devolve o corpo da requisição com senha, token e e-mail mascarados.
        /// Corpo que não é JSON é registrado só pelo tamanho.
        /// </summary>
        public static string DeserializarBody(string body)
        {
            if (string.IsNullOrWhiteSpace(body))
                return string.Empty;

            try
            {
                var json = JsonNode.Parse(body);
                Mascarar(json);
                return json?.ToJsonString() ?? string.Empty;
            }
            catch (JsonException)
            {
                return $"[corpo não JSON com {body.Length} caracteres]";
            }
        }

        private static void Mascarar(JsonNode? node)
        {
            switch (node)
            {
                case JsonObject objeto:
                    foreach (var chave in objeto.Select(p => p.Key).ToList())
                    {
                        if (CamposSensiveis.Contains(chave))
                            objeto[chave] = "***";
                        else
                            Mascarar(objeto[chave]);
                    }
                    break;
                case JsonArray lista:
                    foreach (var item in lista)
                        Mascarar(item);
                    break;
            }
        }

        private static async Task HandleExceptionAsync(HttpContext context, HttpStatusCode statusCode, string mensagem)
        {
            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)statusCode;

            var response = JsonSerializer.Serialize(new { mensagem });
            await context.Response.WriteAsync(response);
        }
    }
}