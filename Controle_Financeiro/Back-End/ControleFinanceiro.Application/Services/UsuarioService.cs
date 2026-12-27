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
        private readonly ITokenRecuperacaoSenhaRepository _tokenSenhaRepository;
        private readonly TimeProvider _relogio;

        public UsuarioService(
            IUsuarioRepository usuarioRepository,
            ITokenRecuperacaoSenhaRepository tokenSenhaRepository,
            TimeProvider relogio)
        {
            _usuarioRepository = usuarioRepository;
            _tokenSenhaRepository = tokenSenhaRepository;
            _relogio = relogio;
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

        public async Task TrocarSenhaAsync(int id, string senhaAtual, string novaSenha)
        {
            var usuario = await ConferirSenhaAsync(id, senhaAtual);

            DomainExceptionValidation.When(string.IsNullOrEmpty(novaSenha) || novaSenha.Length < 8,
                RecuperacaoSenhaOpcoes.MensagemSenhaCurta);

            usuario.RedefinirSenha(BCrypt.Net.BCrypt.HashPassword(novaSenha));
            await _tokenSenhaRepository.InvalidarAbertosAsync(id, _relogio.GetUtcNow().UtcDateTime);
            // Salva tudo junto.
            await _usuarioRepository.SaveAsync();
        }

        public async Task DeleteAsync(int id, string senha)
        {
            var usuario = await ConferirSenhaAsync(id, senha);
            await _usuarioRepository.ExcluirComTudoAsync(usuario);
        }

        private async Task<Usuario> ConferirSenhaAsync(int id, string senha)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException($"Usuário com ID {id} não encontrado.");

            DomainExceptionValidation.When(
                string.IsNullOrEmpty(senha) || !BCrypt.Net.BCrypt.Verify(senha, usuario.HashSenha),
                ConfirmacaoEmailOpcoes.MensagemSenhaIncorreta);
            return usuario;
        }
    }
}
