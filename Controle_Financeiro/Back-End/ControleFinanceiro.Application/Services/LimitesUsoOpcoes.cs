using System.Globalization;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Application.Services
{
    /// <summary>
    /// Limites de cada conta, ajustáveis pela seção LimitesUso (LimitesUso__Cartoes, por exemplo).
    /// </summary>
    public class LimitesUsoOpcoes
    {
        public const string Secao = "LimitesUso";
        public const int LinhasPorImportacao = 500;
        public const string MensagemMuitasAcoes = "Muitas ações em pouco tempo. Aguarde um minuto e tente de novo.";

        public int RequisicoesPorMinuto { get; set; } = 200;
        public int GravacoesPorMinuto { get; set; } = 60;

        public int Transacoes { get; set; } = 10_000;
        public int ComprasParceladas { get; set; } = 500;
        public int Categorias { get; set; } = 200;
        public int Cartoes { get; set; } = 30;
        public int Recorrencias { get; set; } = 100;
        public int Metas { get; set; } = 20;

        public void ConferirTransacoes(int atuais) => Conferir(atuais, Transacoes, "transações", "alguma", "outra");
        public void ConferirComprasParceladas(int atuais) => Conferir(atuais, ComprasParceladas, "compras parceladas", "alguma", "outra");
        public void ConferirCategorias(int atuais) => Conferir(atuais, Categorias, "categorias", "alguma", "outra");
        public void ConferirCartoes(int atuais) => Conferir(atuais, Cartoes, "cartões", "algum", "outro");
        public void ConferirRecorrencias(int atuais) => Conferir(atuais, Recorrencias, "lançamentos recorrentes", "algum", "outro");
        public void ConferirMetas(int atuais) => Conferir(atuais, Metas, "metas", "alguma", "outra");

        /// <summary>A importação entra inteira ou não entra, então a soma é conferida antes.</summary>
        public void ConferirImportacao(int atuais, int novas)
        {
            if (atuais + novas <= Transacoes)
                return;

            var cabem = Math.Max(0, Transacoes - atuais);
            throw new OperacaoInvalidaException(
                $"A importação passa do limite de {Numero(Transacoes)} transações. Espaço livre na conta: {Numero(cabem)}.");
        }

        private static void Conferir(int atuais, int limite, string itens, string algum, string outro)
        {
            if (atuais < limite)
                return;

            throw new OperacaoInvalidaException(
                $"Você chegou ao limite de {Numero(limite)} {itens}. Exclua {algum} para criar {outro}.");
        }

        // Separador de milhar escrito à mão para não depender do idioma instalado no servidor.
        private static string Numero(int valor) =>
            valor.ToString("N0", CultureInfo.InvariantCulture).Replace(',', '.');
    }
}
