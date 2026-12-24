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

        public CartaoService(
            ICartaoRepository cartaoRepository,
            IUsuarioRepository usuarioRepository,
            IRecorrenciaRepository recorrenciaRepository,
            LimitesUsoOpcoes limites)
        {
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
                    $"Cartão com ID {id} não encontrado.");

            return cartao.ParaDTO();
        }

        public async Task<CartaoConsultarDTO> AddAsync(
            CartaoIncluirDTO dto, int usuarioId)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(usuarioId);

            if (usuario == null)
                throw new NaoEncontradoException("Usuário não encontrado.");

            _limites.ConferirCartoes(await _cartaoRepository.ContarAsync(usuarioId));

            var cartao = new Cartao(
                dto.Nome,
                dto.Imagem,
                dto.DiaFechamento,
                dto.DiaVencimento,
                usuario);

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
                    $"Cartão com ID {id} não encontrado.");

            cartao.Update(
                dto.Nome,
                dto.Imagem,
                dto.DiaFechamento,
                dto.DiaVencimento);

            await _cartaoRepository.SaveAsync();

            return cartao.ParaDTO();
        }

        public async Task DeleteAsync(int id, int usuarioId)
        {
            var cartao = await _cartaoRepository.GetByIdAsync(id, usuarioId);

            if (cartao == null)
                throw new NaoEncontradoException(
                    $"Cartão com ID {id} não encontrado.");

            if (await _recorrenciaRepository.UsaCartaoAsync(id))
                throw new OperacaoInvalidaException("Há lançamentos recorrentes com este cartão. Exclua ou altere eles antes.");

            await _cartaoRepository.DeleteAsync(cartao);
            await _cartaoRepository.SaveAsync();
        }
    }
}
