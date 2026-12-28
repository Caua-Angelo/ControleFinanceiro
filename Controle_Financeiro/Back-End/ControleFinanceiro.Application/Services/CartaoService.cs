using ControleFinanceiro.Domain.Validation;

using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Mapping;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Application.Services
{
    public class CartaoService : ICartaoService
    {
        private readonly ICartaoRepository _cartaoRepository;
        private readonly LimitesUsoOpcoes _limites;
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly IRecorrenciaRepository _recorrenciaRepository;
        private readonly IPagamentoFaturaRepository _pagamentos;

        public CartaoService(
            ICartaoRepository cartaoRepository,
            IUsuarioRepository usuarioRepository,
            IRecorrenciaRepository recorrenciaRepository,
            IPagamentoFaturaRepository pagamentos,
            LimitesUsoOpcoes limites)
        {
            _pagamentos = pagamentos;
            _recorrenciaRepository = recorrenciaRepository;
            _limites = limites;
            _cartaoRepository = cartaoRepository;
            _usuarioRepository = usuarioRepository;
        }

        public async Task<IEnumerable<CartaoConsultarDTO>> ListAsync(int usuarioId)
        {
            var cartoes = await _cartaoRepository.ListAsync(usuarioId);
            return cartoes.Select(x => x.ParaDTO()).ToList();
        }

        public async Task<CartaoConsultarDTO> GetByIdAsync(int id, int usuarioId)
        {
            var cartao = await _cartaoRepository.GetByIdAsync(id, usuarioId);

            if (cartao == null)
                throw new NaoEncontradoException(
                    "Este cartão não existe mais. Atualize a página.");

            return cartao.ParaDTO();
        }

        public async Task<CartaoConsultarDTO> AddAsync(
            CartaoIncluirDTO dto, int usuarioId)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(usuarioId);

            if (usuario == null)
                throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");

            _limites.ConferirCartoes(await _cartaoRepository.ContarAsync(usuarioId));

            var cartao = new Cartao(
                dto.Nome,
                dto.Imagem,
                dto.DiaFechamento,
                dto.DiaVencimento,
                usuario);
            cartao.DefinirLimite(dto.Limite);

            await _cartaoRepository.AddAsync(cartao);
            await _cartaoRepository.SaveAsync();

            return cartao.ParaDTO();
        }

        public async Task<CartaoConsultarDTO> UpdateAsync(
            int id, CartaoAlterarDTO dto, int usuarioId)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(usuarioId);
            var cartao = await _cartaoRepository.GetByIdAsync(id, usuarioId);

            if (cartao == null)
                throw new NaoEncontradoException(
                    "Este cartão não existe mais. Atualize a página.");

            cartao.Update(
                dto.Nome,
                dto.Imagem,
                dto.DiaFechamento,
                dto.DiaVencimento);
            cartao.DefinirLimite(dto.Limite);

            await _cartaoRepository.SaveAsync();

            return cartao.ParaDTO();
        }

        public async Task DeleteAsync(int id, int usuarioId)
        {
            var cartao = await _cartaoRepository.GetByIdAsync(id, usuarioId);

            if (cartao == null)
                throw new NaoEncontradoException(
                    "Este cartão não existe mais. Atualize a página.");

            if (await _recorrenciaRepository.UsaCartaoAsync(id))
                throw new OperacaoInvalidaException("Este cartão é usado em transações que se repetem todo mês. Troque o cartão delas ou exclua essas transações antes.");

            if (await _cartaoRepository.TemComprasAsync(id))
                throw new OperacaoInvalidaException("Este cartão tem compras e não pode ser excluído.");

            // Os pagamentos de fatura saem junto; o banco também os apaga pela ligação com o cartão.
            await _pagamentos.ExcluirDoCartaoAsync(id);
            await _cartaoRepository.DeleteAsync(cartao);
            await _cartaoRepository.SaveAsync();
        }
    }
}
