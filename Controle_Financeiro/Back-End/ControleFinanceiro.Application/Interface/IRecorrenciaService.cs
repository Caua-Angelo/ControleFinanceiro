using ControleFinanceiro.Application.DTO.Recorrencia;

namespace ControleFinanceiro.Application.Interfaces;

public interface IRecorrenciaService
{
    Task<IEnumerable<RecorrenciaConsultarDTO>> ListarAsync(int userId);

    Task<RecorrenciaConsultarDTO> CriarAsync(RecorrenciaCriarDTO dto, int userId);

    Task<RecorrenciaConsultarDTO> AtualizarAsync(int id, RecorrenciaAtualizarDTO dto, int userId);

    Task<RecorrenciaConsultarDTO> PausarAsync(int id, int userId);

    Task<RecorrenciaConsultarDTO> RetomarAsync(int id, int userId);

    Task ExcluirAsync(int id, int userId);

    /// <summary>Cria as transações vencidas da conta. Uma falha vai para o log e não é repassada.</summary>
    Task LancarVencidasAsync(int userId);
}
