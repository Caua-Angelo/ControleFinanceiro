using ControleFinanceiro.Domain.Validation;

using AutoMapper;
using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.Interfaces;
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
        private readonly IMapper _mapper;

        public CartaoService(
            ICartaoRepository cartaoRepository,
            IUsuarioRepository usuarioRepository,
            IRecorrenciaRepository recorrenciaRepository,
            IMapper mapper,
            LimitesUsoOpcoes limites)
        {
            _recorrenciaRepository = recorrenciaRepository;
            _limites = limites;
            _cartaoRepository = cartaoRepository;
            _usuarioRepository = usuarioRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<CartaoConsultarDTO>> ListAsync(int usuarioId)
        {
            var cartoes = await _cartaoRepository.ListAsync(usuarioId);
            return _mapper.Map<IEnumerable<CartaoConsultarDTO>>(cartoes);
        }

        public async Task<CartaoConsultarDTO> GetByIdAsync(int id, int usuarioId)
        {
            var cartao = await _cartaoRepository.GetByIdAsync(id, usuarioId);

            if (cartao == null)
                throw new NaoEncontradoException(
                    $"Cartão com ID {id} não encontrado.");

            return _mapper.Map<CartaoConsultarDTO>(cartao);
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

            return _mapper.Map<CartaoConsultarDTO>(cartao);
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

            return _mapper.Map<CartaoConsultarDTO>(cartao);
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
