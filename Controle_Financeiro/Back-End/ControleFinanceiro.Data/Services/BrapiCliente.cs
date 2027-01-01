using System.Net;
using System.Net.Http.Headers;
using System.Text.Json;
using System.Text.RegularExpressions;
using ControleFinanceiro.Domain.Interfaces;

namespace ControleFinanceiro.Infra.Data.Services
{
    /// <summary>
    /// Preços da B3 pela brapi. A lista traz todos os ativos numa consulta só e hoje responde sem chave;
    /// com uma chave configurada, ela vai no cabeçalho.
    /// </summary>
    public partial class BrapiCliente : IFonteDeCotacoes
    {
        public const string EnderecoDosPrecos = "https://brapi.dev/api/quote/list?limit=10000";
        private const string PastaDosLogos = "https://icons.brapi.dev/icons/";
        private const int MaiorLogo = 200_000;
        private const int MaiorLista = 5_000_000;

        private readonly HttpClient _http;
        private readonly string? _chave;

        public BrapiCliente(HttpClient http, string? chave)
        {
            _http = http;
            _chave = string.IsNullOrWhiteSpace(chave) ? null : chave.Trim();
        }

        public static HttpClient CriarHttp() => new(new SocketsHttpHandler
        {
            AutomaticDecompression = DecompressionMethods.All,
            PooledConnectionLifetime = TimeSpan.FromMinutes(15),
        })
        {
            Timeout = TimeSpan.FromSeconds(15),
            MaxResponseContentBufferSize = MaiorLista,
        };

        [GeneratedRegex("^[A-Z0-9]{4,12}$")]
        private static partial Regex CodigoValido();

        public async Task<IReadOnlyCollection<AtivoCotado>> BuscarAsync(CancellationToken cancellationToken)
        {
            using var pedido = new HttpRequestMessage(HttpMethod.Get, EnderecoDosPrecos);
            if (_chave != null)
                pedido.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _chave);

            using var resposta = await _http.SendAsync(pedido, cancellationToken);
            resposta.EnsureSuccessStatusCode();

            using var json = JsonDocument.Parse(await resposta.Content.ReadAsByteArrayAsync(cancellationToken));
            var ativos = new Dictionary<string, AtivoCotado>();
            foreach (var item in json.RootElement.GetProperty("stocks").EnumerateArray())
            {
                var codigo = Texto(item, "stock");
                if (codigo == null || !CodigoValido().IsMatch(codigo)) continue;
                if (!item.TryGetProperty("close", out var preco) || preco.ValueKind != JsonValueKind.Number) continue;
                if (!preco.TryGetDecimal(out var valor) || valor <= 0) continue;

                ativos[codigo] = new AtivoCotado(codigo, valor, Texto(item, "logo") == EnderecoDoLogo(codigo));
            }

            // Uma lista vazia apagaria os preços guardados.
            return ativos.Count > 0 ? ativos.Values : throw new InvalidDataException("A brapi não devolveu nenhum preço.");
        }

        public async Task<byte[]?> BuscarLogoAsync(string codigo, CancellationToken cancellationToken)
        {
            if (!CodigoValido().IsMatch(codigo)) return null;

            using var resposta = await _http.GetAsync(EnderecoDoLogo(codigo), cancellationToken);
            if (resposta.StatusCode == HttpStatusCode.NotFound) return null;
            resposta.EnsureSuccessStatusCode();
            if (resposta.Content.Headers.ContentType?.MediaType != "image/svg+xml") return null;

            var logo = await resposta.Content.ReadAsByteArrayAsync(cancellationToken);
            return logo.Length is > 0 and <= MaiorLogo ? logo : null;
        }

        private static string EnderecoDoLogo(string codigo) => $"{PastaDosLogos}{codigo}.svg";

        private static string? Texto(JsonElement item, string campo) =>
            item.TryGetProperty(campo, out var valor) && valor.ValueKind == JsonValueKind.String ? valor.GetString() : null;
    }
}
