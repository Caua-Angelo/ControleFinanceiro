namespace ControleFinanceiro.Application.Services
{
    /// <summary>Conta as mensagens de contato do dia, de todo mundo. Fica na memória da API.</summary>
    public class LimiteDeContato
    {
        private readonly Lock _trava = new();
        private readonly ContatoOpcoes _opcoes;
        private readonly TimeProvider _relogio;
        private DateOnly _dia;
        private int _quantidade;

        public LimiteDeContato(ContatoOpcoes opcoes, TimeProvider relogio)
        {
            _opcoes = opcoes;
            _relogio = relogio;
        }

        /// <summary>Falso quando o dia já chegou ao teto.</summary>
        public bool Contar()
        {
            lock (_trava)
            {
                var hoje = DateOnly.FromDateTime(_relogio.GetUtcNow().UtcDateTime);
                if (hoje != _dia)
                {
                    _dia = hoje;
                    _quantidade = 0;
                }

                if (_quantidade >= _opcoes.LimiteDiario)
                    return false;

                _quantidade++;
                return true;
            }
        }
    }
}
