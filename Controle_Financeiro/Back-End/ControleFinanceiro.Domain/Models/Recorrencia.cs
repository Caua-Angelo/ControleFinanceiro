using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Domain.Models
{
    /// <summary>Lançamento que se repete todo mês, como salário, aluguel e assinaturas.</summary>
    public class Recorrencia
    {
        /// <summary>Quantos meses para trás a primeira data pode estar.</summary>
        public const int MesesNoPassado = 12;

        public int Id { get; private set; }

        public string Descricao { get; private set; } = null!;

        public decimal Valor { get; private set; }

        public TipoTransacao Tipo { get; private set; }

        public int CategoriaId { get; private set; }
        public Categoria Categoria { get; private set; } = null!;

        public int UsuarioId { get; private set; }
        public Usuario Usuario { get; private set; } = null!;

        public int? CartaoId { get; private set; }
        public Cartao? Cartao { get; private set; }

        /// <summary>Dia escolhido (1 a 31). Nos meses mais curtos, vale o último dia.</summary>
        public int DiaDoMes { get; private set; }

        /// <summary>Data do próximo lançamento. O mês dela nunca foi lançado.</summary>
        public DateOnly ProximaData { get; private set; }

        /// <summary>Primeiro dia do último mês a lançar; nulo quando não tem fim.</summary>
        public DateOnly? MesFinal { get; private set; }

        public bool Pausada { get; private set; }

        public bool Encerrada => MesFinal is { } fim && PrimeiroDia(ProximaData) > fim;

        protected Recorrencia() { }

        public Recorrencia(string descricao, decimal valor, TipoTransacao tipo, Categoria categoria, Usuario usuario,
            DateOnly primeiraData, DateOnly hoje, DateOnly? mesFinal = null, Cartao? cartao = null)
        {
            descricao = Transacao.ValidarDados(descricao, valor, tipo, categoria, usuario, cartao);

            DomainExceptionValidation.When(primeiraData == default, "A data do primeiro lançamento é obrigatória.");

            DomainExceptionValidation.When(primeiraData < hoje.AddMonths(-MesesNoPassado),
                $"O primeiro lançamento pode ser de até {MesesNoPassado} meses atrás.");

            DomainExceptionValidation.When(primeiraData > hoje.AddYears(5),
                "O primeiro lançamento está longe demais.");

            var fim = PrimeiroDia(mesFinal);
            DomainExceptionValidation.When(fim < PrimeiroDia(primeiraData),
                "O mês final não pode ser antes do primeiro lançamento.");

            Usuario = usuario;
            UsuarioId = usuario.Id;
            Tipo = tipo;
            DiaDoMes = primeiraData.Day;
            ProximaData = primeiraData;
            MesFinal = fim;
            Preencher(descricao, valor, categoria, cartao);
        }

        /// <summary>Muda os próximos lançamentos. O que já foi lançado não é alterado.</summary>
        public void Atualizar(string descricao, decimal valor, Categoria categoria, Cartao? cartao, int diaDoMes, DateOnly? mesFinal, DateOnly hoje)
        {
            descricao = Transacao.ValidarDados(descricao, valor, Tipo, categoria, Usuario, cartao);

            DomainExceptionValidation.When(diaDoMes < 1 || diaDoMes > 31, "O dia do mês deve estar entre 1 e 31.");

            var estavaEncerrada = Encerrada;

            Preencher(descricao, valor, categoria, cartao);
            DiaDoMes = diaDoMes;
            ProximaData = NoMes(ProximaData);
            MesFinal = PrimeiroDia(mesFinal);

            // Reabrir uma recorrência encerrada não lança os meses em que ela esteve parada.
            if (estavaEncerrada && !Encerrada)
                PularAte(hoje);
        }

        public void Pausar() => Pausada = true;

        /// <summary>Volta a lançar no primeiro vencimento a partir de hoje. Os meses pausados não são lançados.</summary>
        public void Retomar(DateOnly hoje)
        {
            if (!Pausada)
                return;

            Pausada = false;
            PularAte(hoje);
        }

        /// <summary>Monta as transações vencidas até hoje e avança a próxima data.</summary>
        public List<Transacao> LancarVencidas(DateOnly hoje)
        {
            var transacoes = new List<Transacao>();

            while (!Pausada && !Encerrada && ProximaData <= hoje)
            {
                transacoes.Add(Transacao.DaRecorrencia(this, ProximaData));
                Avancar();
            }

            return transacoes;
        }

        private void PularAte(DateOnly hoje)
        {
            while (ProximaData < hoje)
                Avancar();
        }

        private void Avancar() => ProximaData = NoMes(PrimeiroDia(ProximaData).AddMonths(1));

        private DateOnly NoMes(DateOnly mes) =>
            new(mes.Year, mes.Month, Math.Min(DiaDoMes, DateTime.DaysInMonth(mes.Year, mes.Month)));

        private static DateOnly PrimeiroDia(DateOnly data) => new(data.Year, data.Month, 1);

        private static DateOnly? PrimeiroDia(DateOnly? data) => data is { } valor ? PrimeiroDia(valor) : null;

        private void Preencher(string descricao, decimal valor, Categoria categoria, Cartao? cartao)
        {
            Descricao = descricao;
            Valor = valor;
            Categoria = categoria;
            CategoriaId = categoria.Id;
            Cartao = cartao;
            CartaoId = cartao?.Id;
        }
    }
}
