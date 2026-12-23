using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;

namespace ControleFinanceiro.Application.Services
{
    /// <summary>Token dos links enviados por e-mail. O banco guarda só o hash.</summary>
    public static class TokenDeEmail
    {
        public static string Gerar() => Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(32));

        public static string CalcularHash(string token) =>
            Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
    }
}
