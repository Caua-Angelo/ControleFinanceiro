using ControleFinanceiro.Domain.Validation;
using AutoMapper;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Application.Services
{
    public class TransacaoService : ITransacaoService
    {
        private readonly ITransacaoRepository _transacaoRepository;
        private readonly LimitesUsoOpcoes _limites;
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly ICategoriaRepository _categoriaRepository;
        private readonly ICartaoRepository _cartaoRepository;
        private readonly IRecorrenciaService _recorrencias;
        private readonly IMapper _mapper;

        public TransacaoService(
            ITransacaoRepository transacaoRepository,
            IUsuarioRepository usuarioRepository,
            ICategoriaRepository categoriaRepository,
            ICartaoRepository cartaoRepository,
            IRecorrenciaService recorrencias,
            IMapper mapper,
            LimitesUsoOpcoes limites)
        {
            _recorrencias = recorrencias;
            _limites = limites;
            _transacaoRepository = transacaoRepository;
            _usuarioRepository = usuarioRepository;
            _categoriaRepository = categoriaRepository;
            _cartaoRepository = cartaoRepository;
            _mapper = mapper;
        }


        public async Task<TransacaoConsultarDTO> GetByIdAsync(int id, int userId)
        {
            var transacao = await _transacaoRepository.GetByIdAsync(id);

            if (transacao == null)
                throw new NaoEncontradoException("Transação não encontrada.");

            if (transacao.UsuarioId != userId)
                throw new ForbiddenException("Acesso negado.");

            return _mapper.Map<TransacaoConsultarDTO>(transacao);
        }


        public async Task<IEnumerable<TransacaoConsultarDTO>> ListByUserAsync(int userId)
        {
            // O servidor dorme quando ninguém usa, então as recorrentes são lançadas aqui, e não por agendamento.
            await _recorrencias.LancarVencidasAsync(userId);

            var transacoes = await _transacaoRepository.ListByUserAsync(userId);
            return _mapper.Map<IEnumerable<TransacaoConsultarDTO>>(transacoes);
        }

        public async Task<TransacaoConsultarDTO> AddAsync(TransacaoCriarDTO dto, int userId)
        {
            var usuario = await _usuarioRepository.GetByIdAsync(userId);
            if (usuario == null)
                throw new OperacaoInvalidaException("Usuário não encontrado.");

            var categoria = await _categoriaRepository.GetByIdAsync(dto.CategoriaId, userId);
            if (categoria == null)
                throw new OperacaoInvalidaException("Categoria não encontrada.");

            var cartao = await ObterCartaoAsync(dto.CartaoId, userId);

            _limites.ConferirTransacoes(await _transacaoRepository.ContarAsync(userId));

            var transacao = new Transacao(
                dto.Descricao,
                dto.Valor,
                dto.Tipo,
                categoria,
                usuario, 
                dto.Data,
                cartao
            );


            await _transacaoRepository.AddAsync(transacao);
            await _transacaoRepository.SaveAsync();

            return _mapper.Map<TransacaoConsultarDTO>(transacao);
        }

        public async Task<TransacaoConsultarDTO> UpdateAsync(int id, TransacaoAtualizarDTO dto, int userId)
        {
            var transacao = await _transacaoRepository.GetByIdAsync(id);
            if (transacao == null)
                throw new NaoEncontradoException("Transação não encontrada.");

            if (transacao.UsuarioId != userId)
                throw new ForbiddenException("Acesso negado.");

            var categoria = await _categoriaRepository.GetByIdAsync(dto.CategoriaId, userId);
            if (categoria == null)
                throw new OperacaoInvalidaException("Categoria não encontrada.");

            if (dto.Valor <= 0)
                throw new OperacaoInvalidaException("Valor deve ser maior que zero.");

            var cartao = await ObterCartaoAsync(dto.CartaoId, userId);

            transacao.Update(
                dto.Descricao,
                dto.Valor,
                dto.Tipo,
                categoria,
                transacao.Usuario,
                dto.Data,
                cartao
            );

            await _transacaoRepository.SaveAsync();

            return _mapper.Map<TransacaoConsultarDTO>(transacao);
        }

        public async Task DeleteAsync(int id, int userId)
        {
            var transacao = await _transacaoRepository.GetByIdAsync(id);
            if (transacao == null)
                throw new NaoEncontradoException("Transação não encontrada.");

            if (transacao.UsuarioId != userId)
                throw new ForbiddenException("Acesso negado.");

            await _transacaoRepository.DeleteAsync(transacao);
            await _transacaoRepository.SaveAsync();
        }

        private async Task<Cartao?> ObterCartaoAsync(int? cartaoId, int userId)
        {
            if (!cartaoId.HasValue)
                return null;

            var cartao = await _cartaoRepository.GetByIdAsync(
                cartaoId.Value,
                userId);

            if (cartao == null)
                throw new OperacaoInvalidaException(
                    "Cartão não encontrado para este usuário.");

            return cartao;
        }

    }
}
