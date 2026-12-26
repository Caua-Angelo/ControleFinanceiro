using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Mapping;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Application.Services
{
    public class UsuarioService : IUsuarioService
    {
        private readonly IUsuarioRepository _usuarioRepository;

        public UsuarioService(IUsuarioRepository usuarioRepository)
        {
            _usuarioRepository = usuarioRepository;
        }

        public async Task<UsuarioConsultarDTO> GetByIdAsync(int id)
        {
            var usuario = await _usuarioRepository.GetByIdAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException($"Usuário com ID {id} não encontrado.");

            return usuario.ParaDTO();
        }

        
        public async Task<UsuarioConsultarDTO> AddAsync(UsuarioIncluirDTO dto)
        {
            var existente = await _usuarioRepository.GetByEmailAsync(dto.Email);
            if (existente != null)
                throw new OperacaoInvalidaException("Já existe um usuário cadastrado com este e-mail.");

            var usuario = new Usuario(
                dto.Nome,
                dto.DataNascimento,
                dto.Email,
                BCrypt.Net.BCrypt.HashPassword(dto.Senha));

            await _usuarioRepository.AddAsync(usuario);
            await _usuarioRepository.SaveAsync();

            return usuario.ParaDTO();
        }

        
        public async Task<UsuarioConsultarDTO> UpdateAsync(int id, UsuarioAlterarDTO dto)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException($"Usuário com ID {id} não encontrado.");

            usuario.Update(dto.Nome,dto.DataNascimento); 

            await _usuarioRepository.SaveAsync();

            return usuario.ParaDTO();
        }

        
        public async Task SalvarTemaAsync(int id, string tema)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException($"Usuário com ID {id} não encontrado.");

            usuario.DefinirTema(tema);

            await _usuarioRepository.SaveAsync();
        }

        public async Task SalvarProximaFaturaAsync(int id, bool mostrar)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException($"Usuário com ID {id} não encontrado.");

            usuario.DefinirMostrarProximaFatura(mostrar);

            await _usuarioRepository.SaveAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var usuario = await _usuarioRepository.GetByIdAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException($"Usuário com ID {id} não encontrado.");

            await _usuarioRepository.DeleteAsync(usuario);
            await _usuarioRepository.SaveAsync();
        }
    }
}
