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
        private readonly ITokenConfirmacaoEmailRepository _tokenEmailRepository;
        private readonly TimeProvider _relogio;

        public UsuarioService(
            IUsuarioRepository usuarioRepository,
            ITokenRecuperacaoSenhaRepository tokenSenhaRepository,
            ITokenConfirmacaoEmailRepository tokenEmailRepository,
            TimeProvider relogio)
        {
            _usuarioRepository = usuarioRepository;
            _tokenSenhaRepository = tokenSenhaRepository;
            _tokenEmailRepository = tokenEmailRepository;
            _relogio = relogio;
        }

        public async Task<UsuarioConsultarDTO> GetByIdAsync(int id)
        {
            var usuario = await _usuarioRepository.GetByIdAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");

            return usuario.ParaDTO();
        }

        
        public async Task<UsuarioConsultarDTO> AddAsync(UsuarioIncluirDTO dto)
        {
            var existente = await _usuarioRepository.GetByEmailAsync(dto.Email);
            if (existente != null)
                throw new OperacaoInvalidaException("Já existe uma conta com este e-mail. Entre nela ou use outro.");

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
                throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");

            usuario.Update(dto.Nome,dto.DataNascimento); 

            await _usuarioRepository.SaveAsync();

            return usuario.ParaDTO();
        }

        
        public async Task SalvarTemaAsync(int id, string tema)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");

            usuario.DefinirTema(tema);

            await _usuarioRepository.SaveAsync();
        }

        public async Task SalvarMoedaAsync(int id, string moeda)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");

            usuario.DefinirMoeda(moeda);

            await _usuarioRepository.SaveAsync();
        }

        public async Task SalvarProximaFaturaAsync(int id, bool mostrar)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");

            usuario.DefinirMostrarProximaFatura(mostrar);

            await _usuarioRepository.SaveAsync();
        }

        public async Task SalvarLembreteVencimentoAsync(int id, bool ligado)
        {
            var usuario = await _usuarioRepository.GetByIdTrackedAsync(id);
            if (usuario == null)
                throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");

            usuario.DefinirLembreteVencimento(ligado);

            await _usuarioRepository.SaveAsync();
        }

        public async Task TrocarSenhaAsync(int id, string senhaAtual, string novaSenha)
        {
            var usuario = await ConferirSenhaAsync(id, senhaAtual);

            DomainExceptionValidation.When(string.IsNullOrEmpty(novaSenha) || novaSenha.Length < 8,
                RecuperacaoSenhaOpcoes.MensagemSenhaCurta);

            usuario.RedefinirSenha(BCrypt.Net.BCrypt.HashPassword(novaSenha));
            var agora = _relogio.GetUtcNow().UtcDateTime;
            await _tokenSenhaRepository.InvalidarAbertosAsync(id, agora);
            await _tokenEmailRepository.InvalidarTrocasAbertasAsync(id, agora);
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
                throw new NaoEncontradoException("Não encontramos a sua conta. Saia e entre de novo.");

            DomainExceptionValidation.When(
                !Senhas.Confere(senha, usuario),
                Senhas.MensagemDeRecusa(usuario));
            return usuario;
        }
    }
}
