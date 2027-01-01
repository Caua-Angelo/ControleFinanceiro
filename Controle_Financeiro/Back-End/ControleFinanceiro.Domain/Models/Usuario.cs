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

        /// <summary>Nulo em quem criou a conta pelo Google e ainda não criou uma senha.</summary>
        public string? HashSenha { get; private set; }

        public bool TemSenha => !string.IsNullOrEmpty(HashSenha);

        /// <summary>O "sub" da conta do Google que entra nesta conta. Nulo em quem nunca entrou pelo Google.</summary>
        public string? GoogleId { get; private set; }

        public int VersaoSessao { get; private set; }

        /// <summary>Nulo enquanto falta confirmar o e-mail.</summary>
        public DateTime? EmailConfirmadoEm { get; private set; }

        /// <summary>Nulo nas contas criadas antes da confirmação de e-mail, que nunca são apagadas por falta dela.</summary>
        public DateTime? CriadoEm { get; private set; }

        /// <summary>Preenchido enquanto a conta está bloqueada por quem cuida do site. Os dados continuam guardados.</summary>
        public DateTime? BloqueadoEm { get; private set; }

        /// <summary>Último dia de uso, no horário de Brasília. Nulo em quem não entrou desde que o site passou a guardar.</summary>
        public DateOnly? UltimoAcesso { get; private set; }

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

        /// <summary>Conta nova de quem entra pelo Google: nasce sem senha.</summary>
        public static Usuario PeloGoogle(string? nome, string email, string googleId)
        {
            var usuario = new Usuario { GoogleId = googleId };
            usuario.ValidateDomain(NomeAceito(nome), null, email);
            return usuario;
        }

        /// <summary>
        /// Liga a conta do Google de quem provou ser dono do e-mail. Se ninguém tinha confirmado o e-mail,
        /// outra pessoa pode ter feito o cadastro: a senha e os logins dela deixam de valer.
        /// </summary>
        public void LigarAoGoogle(string googleId, DateTime agora)
        {
            DomainExceptionValidation.When(GoogleId is not null && GoogleId != googleId,
                "Esta conta já está ligada a outra conta do Google.");

            if (EmailConfirmadoEm is null)
            {
                HashSenha = null;
                VersaoSessao++;
            }

            GoogleId = googleId;
            ConfirmarEmail(agora);
        }

        private const string NomePadrao = "Minha conta";

        /// <summary>Tira do nome do Google o que o Octapod não aceita, como números e emojis.</summary>
        private static string NomeAceito(string? nome)
        {
            var limpo = Regex.Replace(Regex.Replace(nome ?? string.Empty, @"[^\p{L}\s'-]", " "), @"\s+", " ").Trim();
            if (limpo.Length > 60)
                limpo = limpo[..60].Trim();
            return limpo.Length < 3 ? NomePadrao : limpo;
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

        /// <summary>
        /// Troca a senha pelo link que foi ao e-mail. Se ninguém tinha confirmado o e-mail, a conta do Google
        /// ligada pode ser de outra pessoa, e deixa de entrar.
        /// </summary>
        public void RedefinirSenhaPeloLink(string novaSenhaHash, DateTime agora)
        {
            if (EmailConfirmadoEm is null)
                GoogleId = null;

            RedefinirSenha(novaSenhaHash);
            ConfirmarEmail(agora);
        }

        public void RedefinirSenha(string novaSenhaHash)
        {
            AlterarSenha(novaSenhaHash);
            VersaoSessao++;
        }

        /// <summary>Todo login aberto deixa de valer. A pessoa pode entrar de novo.</summary>
        public void EncerrarSessoes() => VersaoSessao++;

        /// <summary>Encerra os logins e impede novos até desbloquear. Trocar a senha não desbloqueia.</summary>
        public void Bloquear(DateTime agora)
        {
            BloqueadoEm ??= agora;
            EncerrarSessoes();
        }

        public void Desbloquear() => BloqueadoEm = null;

        public void RegistrarAcesso(DateOnly dia) => UltimoAcesso = dia;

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
