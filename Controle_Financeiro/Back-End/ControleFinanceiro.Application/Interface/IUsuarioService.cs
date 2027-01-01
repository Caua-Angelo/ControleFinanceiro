using ControleFinanceiro.Application.DTO.Usuario;

namespace ControleFinanceiro.Application.Interfaces
{
    public interface IUsuarioService
    {
        Task<UsuarioConsultarDTO> GetByIdAsync(int id);

        Task<UsuarioConsultarDTO> AddAsync(UsuarioIncluirDTO dto);
        Task<UsuarioConsultarDTO> UpdateAsync(int id, UsuarioAlterarDTO dto);
        Task SalvarTemaAsync(int id, string tema);
        Task SalvarMoedaAsync(int id, string moeda);
        Task SalvarProximaFaturaAsync(int id, bool mostrar);
        Task SalvarLembreteVencimentoAsync(int id, bool ligado);
        /// <summary>Confere a senha atual, troca pela nova e encerra todas as sessões da conta.</summary>
        Task TrocarSenhaAsync(int id, string senhaAtual, string novaSenha);
        /// <summary>Confere a senha e apaga a conta com tudo que é dela.</summary>
        Task DeleteAsync(int id, string senha);

        // Da página Usuários, só para o dono do site.
        Task DesconectarAsync(int id);
        Task BloquearAsync(int id);
        Task DesbloquearAsync(int id);
        /// <summary>Apaga a conta de outra pessoa. Confere o e-mail dela e a senha do dono.</summary>
        Task ExcluirContaAsync(int id, string email, int donoId, string senhaDoDono);
    }
}
