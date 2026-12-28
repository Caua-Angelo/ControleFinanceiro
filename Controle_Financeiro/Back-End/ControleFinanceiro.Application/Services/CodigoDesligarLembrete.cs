using System.Security.Cryptography;
using System.Text;

namespace ControleFinanceiro.Application.Services
{
    /// <summary>
    /// Código do link "Desligar o lembrete": o número da conta e uma assinatura.
    /// Só serve para desligar o lembrete, e nada novo fica guardado.
    /// </summary>
    public static class CodigoDesligarLembrete
    {
        private const string Finalidade = "octapod:lembrete-vencimento:desligar:";

        public static string Gerar(int usuarioId, string chave) => $"{usuarioId}.{Assinar(usuarioId, chave)}";

        /// <summary>O número da conta, ou nulo se o código foi alterado.</summary>
        public static int? Ler(string? codigo, string chave)
        {
            if (string.IsNullOrWhiteSpace(codigo) || codigo.Length > 200 || string.IsNullOrEmpty(chave))
                return null;
            var partes = codigo.Trim().Split('.');
            if (partes.Length != 2 || !int.TryParse(partes[0], System.Globalization.NumberStyles.None, null, out var id) || id <= 0)
                return null;
            var esperada = Encoding.ASCII.GetBytes(Assinar(id, chave));
            var recebida = Encoding.ASCII.GetBytes(partes[1]);
            return CryptographicOperations.FixedTimeEquals(esperada, recebida) ? id : null;
        }

        private static string Assinar(int usuarioId, string chave)
        {
            var hash = HMACSHA256.HashData(Encoding.UTF8.GetBytes(chave), Encoding.UTF8.GetBytes(Finalidade + usuarioId));
            return Convert.ToBase64String(hash).TrimEnd('=').Replace('+', '-').Replace('/', '_');
        }
    }
}
