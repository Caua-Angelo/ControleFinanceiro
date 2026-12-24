using ControleFinanceiro.Application.DTO.Meta;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Application.Services
{
    public class MetaService : IMetaService
    {
        private const int Tentativas = 5;

        private readonly IMetaRepository _metas;
        private readonly LimitesUsoOpcoes _limites;
        private readonly TimeProvider _relogio;

        public MetaService(IMetaRepository metas, LimitesUsoOpcoes limites, TimeProvider relogio)
        {
            _metas = metas;
            _limites = limites;
            _relogio = relogio;
        }

        public async Task<IEnumerable<MetaDTO>> ListarAsync(int usuarioId) =>
            (await _metas.ListarAsync(usuarioId)).Select(ParaDTO).ToList();

        public async Task<MetaDTO> CriarAsync(MetaSalvarDTO dto, int usuarioId)
        {
            _limites.ConferirMetas(await _metas.ContarAsync(usuarioId));

            var meta = new Meta(usuarioId, dto.Nome, dto.Valor, dto.Prazo, _relogio.HojeEmBrasilia());
            _metas.Adicionar(meta);
            await _metas.SalvarAsync();

            return ParaDTO(meta);
        }

        public Task<MetaDTO> AlterarAsync(int id, MetaSalvarDTO dto, int usuarioId) =>
            MudarAsync(id, usuarioId, meta => meta.Alterar(dto.Nome, dto.Valor, dto.Prazo, _relogio.HojeEmBrasilia()));

        public Task<MetaDTO> GuardarAsync(int id, decimal valor, int usuarioId) =>
            MudarAsync(id, usuarioId, meta => meta.Guardar(valor));

        public Task<MetaDTO> RetirarAsync(int id, decimal valor, int usuarioId) =>
            MudarAsync(id, usuarioId, meta => meta.Retirar(valor));

        public Task ExcluirAsync(int id, int usuarioId) => MudarAsync(id, usuarioId, _metas.Excluir);

        /// <summary>Aplica a mudança sobre o valor atual. Se outra chamada gravou antes, lê de novo e repete.</summary>
        private async Task<MetaDTO> MudarAsync(int id, int usuarioId, Action<Meta> mudar)
        {
            for (var i = 0; i < Tentativas; i++)
            {
                var meta = await _metas.BuscarAsync(id, usuarioId)
                    ?? throw new NaoEncontradoException("Meta não encontrada.");

                mudar(meta);
                if (await _metas.SalvarAsync())
                    return ParaDTO(meta);
            }

            throw new OperacaoInvalidaException("Esta meta acabou de mudar. Atualize a página e tente de novo.");
        }

        private static MetaDTO ParaDTO(Meta meta) => new()
        {
            Id = meta.Id,
            Nome = meta.Nome,
            Valor = meta.Valor,
            Guardado = meta.Guardado,
            Prazo = meta.Prazo
        };
    }
}
