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

        /// <summary>Teto de transações excluídas ou recategorizadas num pedido só, o mesmo da importação.</summary>
        public const int TransacoesPorLote = 500;
        public const string MensagemMuitasAcoes = "Muitas ações em pouco tempo. Aguarde um minuto e tente de novo.";

        public int RequisicoesPorMinuto { get; set; } = 200;
        public int GravacoesPorMinuto { get; set; } = 60;

        public int Transacoes { get; set; } = 10_000;
        public int ComprasParceladas { get; set; } = 500;
        public int Cartoes { get; set; } = 30;
        public int Recorrencias { get; set; } = 100;
        public int Metas { get; set; } = 20;
        public int PagamentosFatura { get; set; } = 2_000;

        public void ConferirTransacoes(int atuais) => Conferir(atuais, Transacoes, "transações", "alguma", "outra");
        public void ConferirComprasParceladas(int atuais) => Conferir(atuais, ComprasParceladas, "compras parceladas", "alguma", "outra");
        public void ConferirCartoes(int atuais) => Conferir(atuais, Cartoes, "cartões", "algum", "outro");
        public void ConferirRecorrencias(int atuais) => Conferir(atuais, Recorrencias, "transações que se repetem", "alguma", "outra");
        public void ConferirMetas(int atuais) => Conferir(atuais, Metas, "metas", "alguma", "outra");
        public void ConferirPagamentosFatura(int atuais) => Conferir(atuais, PagamentosFatura, "pagamentos de fatura", "algum", "outro");

        /// <summary>A importação entra inteira ou não entra, então a soma é conferida antes.</summary>
        public void ConferirImportacao(int atuais, int novas)
        {
            if (atuais + novas <= Transacoes)
                return;

            ConferirTransacoes(atuais);
            throw new OperacaoInvalidaException(
                $"Sua conta guarda até {Numero(Transacoes)} transações e só tem espaço para mais {Numero(Transacoes - atuais)}. Escolha menos linhas.");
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
