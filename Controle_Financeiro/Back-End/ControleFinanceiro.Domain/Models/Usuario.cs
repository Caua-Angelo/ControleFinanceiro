using ControleFinanceiro.Domain.Validation;
using System.Text.RegularExpressions;

namespace ControleFinanceiro.Domain.Models
{
    public class Usuario
    {
        public int Id { get; private set; }

        public string Nome { get; private set; } = null!;

        /// <summary>Opcional: nulo em quem não informou.</summary>
        public DateOnly? DataNascimento { get; private set; }

        public ICollection<Transacao> Transacao { get; private set; } = new List<Transacao>();

        public string Email { get; private set; } = null!;

        public string HashSenha { get; private set; } = null!;

        public int VersaoSessao { get; private set; }

        /// <summary>Nulo enquanto falta confirmar o e-mail.</summary>
        public DateTime? EmailConfirmadoEm { get; private set; }

        /// <summary>Nulo nas contas criadas antes da confirmação de e-mail, que nunca são apagadas por falta dela.</summary>
        public DateTime? CriadoEm { get; private set; }

        /// <summary>"claro" ou "escuro". Nulo enquanto a pessoa não escolhe: vale o modo do aparelho.</summary>
        public string? Tema { get; private set; }

        /// <summary>Código ISO 4217 da moeda em que os valores aparecem. Nulo enquanto a pessoa não escolhe: vale o real.</summary>
        /// <remarks>Muda só a exibição: nenhum valor é convertido.</remarks>
        public string? Moeda { get; private set; }

        /// <summary>Moedas que a pessoa pode escolher. A primeira é a de quem nunca escolheu.</summary>
        public static readonly IReadOnlyList<string> MoedasAceitas = ["BRL", "USD", "EUR", "GBP"];

        /// <summary>Abre o site no mês seguinte depois que as faturas do mês vencem.</summary>
        public bool MostrarProximaFatura { get; private set; }

        /// <summary>Manda um e-mail 3 dias antes de pagar cada fatura com algo em aberto. Começa ligado.</summary>
        public bool LembreteVencimento { get; private set; } = true;

        public ICollection<Categoria> Categorias { get; private set; } = new List<Categoria>();

        protected Usuario() { }

        public Usuario(string nome, DateOnly? dataNascimento, string email, string senhaHash)
        {
            ValidateDomain(nome, dataNascimento, email);
            HashSenha = senhaHash;
        }

        public void Update(string nome, DateOnly? dataNascimento)
        {
            ValidateDomain(nome, dataNascimento, Email);
        }
        public void AlterarSenha(string novaSenhaHash)
        {
            DomainExceptionValidation.When(string.IsNullOrEmpty(novaSenhaHash),
                "A senha não pode ser vazia.");

            HashSenha = novaSenhaHash;
        }

        public void RedefinirSenha(string novaSenhaHash)
        {
            AlterarSenha(novaSenhaHash);
            VersaoSessao++;
        }

        public void RegistrarCriacao(DateTime agora) => CriadoEm ??= agora;

        public void ConfirmarEmail(DateTime agora) => EmailConfirmadoEm ??= agora;

        /// <summary>Troca por um e-mail já confirmado pelo link e encerra as sessões abertas, que guardam o e-mail antigo.</summary>
        public void TrocarEmail(string novoEmail, DateTime agora)
        {
            ValidateDomain(Nome, DataNascimento, novoEmail);
            EmailConfirmadoEm = agora;
            VersaoSessao++;
        }

        public void DefinirTema(string tema)
        {
            DomainExceptionValidation.When(tema is not ("claro" or "escuro"),
                "O tema deve ser claro ou escuro.");

            Tema = tema;
        }

        public void DefinirMoeda(string moeda)
        {
            DomainExceptionValidation.When(moeda is null || !MoedasAceitas.Contains(moeda),
                "Escolha uma das moedas da lista.");

            Moeda = moeda;
        }

        public void DefinirMostrarProximaFatura(bool mostrar) => MostrarProximaFatura = mostrar;

        public void DefinirLembreteVencimento(bool ligado) => LembreteVencimento = ligado;

        /// <summary>Forma única do e-mail, usada para gravar e para procurar contas.</summary>
        public static string NormalizarEmail(string? email) => (email ?? string.Empty).Trim().ToLowerInvariant();

        private void ValidateDomain(string nome, DateOnly? dataNascimento, string email)
        {
            nome = nome?.Trim() ?? string.Empty;

            DomainExceptionValidation.When(string.IsNullOrEmpty(nome),
                "Informe o seu nome.");

            DomainExceptionValidation.When(nome.Length < 3 || nome.Length > 60,
                "O nome precisa ter de 3 a 60 letras.");

            DomainExceptionValidation.When(!Regex.IsMatch(nome, @"^[\p{L}\s'-]+$"),
                "No nome, use só letras, espaço, hífen e apóstrofo.");

            DomainExceptionValidation.When(dataNascimento >= DateOnly.FromDateTime(DateTime.Today),
                "A data de nascimento não pode ser uma data futura.");

            email = NormalizarEmail(email);

            DomainExceptionValidation.When(string.IsNullOrEmpty(email),
                "O e-mail precisa ser preenchido.");

            DomainExceptionValidation.When(!Regex.IsMatch(email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"),
                "O e-mail informado não é válido.");

            Nome = nome;
            DataNascimento = dataNascimento;
            Email = email;
        }
    }
}
