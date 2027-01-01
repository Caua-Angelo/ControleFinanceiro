namespace ControleFinanceiro.Application.DTO.Admin
{
    /// <summary>Uma conta na página Usuários. Não leva valores, data de nascimento, senha nem código do Google.</summary>
    /// <param name="CriadoEm">Nulo nas contas de antes da confirmação de e-mail.</param>
    /// <param name="Dono">A conta de quem cuida do site.</param>
    public record ContaConsultarDTO(
        int Id, string Nome, string Email, DateTime? CriadoEm, bool EmailConfirmado, bool TemSenha, bool EntraComGoogle, int Lancamentos, bool Dono);
}
