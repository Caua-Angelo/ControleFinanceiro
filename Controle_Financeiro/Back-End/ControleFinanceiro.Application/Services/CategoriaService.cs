using ControleFinanceiro.Domain.Validation;
using AutoMapper;
using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Application.Services
{
    public class CategoriaService : ICategoriaService
    {
        private readonly ICategoriaRepository _categoriaRepository;
        private readonly LimitesUsoOpcoes _limites;
        private readonly IRecorrenciaRepository _recorrenciaRepository;
        private readonly IMapper _mapper;

        public CategoriaService(
            ICategoriaRepository categoriaRepository,
            IRecorrenciaRepository recorrenciaRepository,
            IMapper mapper,
            LimitesUsoOpcoes limites)
        {
            _recorrenciaRepository = recorrenciaRepository;
            _limites = limites;
            _categoriaRepository = categoriaRepository;
            _mapper = mapper;
        }


        public async Task<IEnumerable<CategoriaConsultarDTO>> ListAsync(int usuarioId)
        {
            var categorias = await _categoriaRepository.ListAsync(usuarioId);
            return _mapper.Map<IEnumerable<CategoriaConsultarDTO>>(categorias);
        }

        
        public async Task<CategoriaConsultarDTO> GetByIdAsync(int id, int usuarioId)
        {
            var categoria = await _categoriaRepository.GetByIdAsync(id, usuarioId);
            if (categoria == null)
                throw new NaoEncontradoException($"Categoria com ID {id} não encontrada.");

            return _mapper.Map<CategoriaConsultarDTO>(categoria);
        }

        
        public async Task<CategoriaConsultarDTO> AddAsync(CategoriaIncluirDTO dto, int usuarioId)
        {
            _limites.ConferirCategorias(await _categoriaRepository.ContarAsync(usuarioId));

            var categoria = _mapper.Map<Categoria>(dto);
            categoria.UsuarioId = usuarioId;

            await _categoriaRepository.AddAsync(categoria);
            await _categoriaRepository.SaveAsync();

            return _mapper.Map<CategoriaConsultarDTO>(categoria);
        }

        
        public async Task<CategoriaConsultarDTO> UpdateAsync(int id, CategoriaAlterarDTO dto, int usuarioId)
        {
            var categoriaExistente = await _categoriaRepository.GetByIdAsync(id, usuarioId);
            if (categoriaExistente == null)
                throw new NaoEncontradoException($"Categoria com ID {id} não encontrada.");

            if (categoriaExistente.UsuarioId == null)
                throw new OperacaoInvalidaException(
                    "Categorias básicas não podem ser alteradas.");

            categoriaExistente.Update(dto.Descricao, dto.Finalidade);

            await _categoriaRepository.SaveAsync();

            return _mapper.Map<CategoriaConsultarDTO>(categoriaExistente);
        }

        
        public async Task DeleteAsync(int id, int usuarioId)
        {
            var categoria = await _categoriaRepository.GetByIdAsync(id, usuarioId);
            if (categoria == null)
                throw new NaoEncontradoException($"Categoria com ID {id} não encontrada.");

            if (categoria.UsuarioId == null)
                throw new OperacaoInvalidaException(
                    "Categorias básicas não podem ser excluídas.");

            if (await _categoriaRepository.PossuiTransacoesAsync(id))
            {
                throw new OperacaoInvalidaException("Categoria possui transações vinculadas");
            }

            if (await _recorrenciaRepository.UsaCategoriaAsync(id))
                throw new OperacaoInvalidaException("Há lançamentos recorrentes com esta categoria. Exclua ou altere eles antes.");

            await _categoriaRepository.DeleteAsync(categoria);
            await _categoriaRepository.SaveAsync();
        }
    }
}
