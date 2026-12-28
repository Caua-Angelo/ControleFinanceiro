using ControleFinanceiro.Application.DTO.PagamentoFatura;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Application.Services
{
    /// <summary>
    /// Guarda os pagamentos de fatura. Quanto falta de cada fatura e o limite usado são calculados no site,
    /// junto da soma das faturas, para os dois números nunca discordarem.
    /// </summary>
    public class PagamentoFaturaService : IPagamentoFaturaService
    {
        private readonly IPagamentoFaturaRepository _pagamentos;
        private readonly ICartaoRepository _cartoes;
        private readonly LimitesUsoOpcoes _limites;
        private readonly TimeProvider _relogio;

        public PagamentoFaturaService(IPagamentoFaturaRepository pagamentos, ICartaoRepository cartoes, LimitesUsoOpcoes limites, TimeProvider relogio)
        {
            _pagamentos = pagamentos;
            _cartoes = cartoes;
            _limites = limites;
            _relogio = relogio;
        }

        public async Task<IEnumerable<PagamentoFaturaDTO>> ListarAsync(int usuarioId) =>
            (await _pagamentos.ListarAsync(usuarioId)).Select(ParaDTO).ToList();

        public async Task<PagamentoFaturaDTO> RegistrarAsync(PagamentoFaturaIncluirDTO dto, int usuarioId)
        {
            if (await _cartoes.GetByIdAsync(dto.CartaoId, usuarioId) is null)
                throw new OperacaoInvalidaException("Este cartão não existe mais. Atualize a página.");

            _limites.ConferirPagamentosFatura(await _pagamentos.ContarAsync(usuarioId));

            var pagamento = new PagamentoFatura(usuarioId, dto.CartaoId, dto.Mes, dto.Valor, dto.Data, _relogio.HojeEmBrasilia());
            _pagamentos.Adicionar(pagamento);
            await _pagamentos.SalvarAsync();

            return ParaDTO(pagamento);
        }

        public async Task ExcluirAsync(int id, int usuarioId)
        {
            var pagamento = await _pagamentos.ObterAsync(id, usuarioId)
                ?? throw new NaoEncontradoException("Este pagamento não existe mais. Atualize a página.");

            _pagamentos.Excluir(pagamento);
            await _pagamentos.SalvarAsync();
        }

        private static PagamentoFaturaDTO ParaDTO(PagamentoFatura pagamento) => new()
        {
            Id = pagamento.Id,
            CartaoId = pagamento.CartaoId,
            Mes = pagamento.Mes,
            Valor = pagamento.Valor,
            Data = pagamento.Data
        };
    }
}
