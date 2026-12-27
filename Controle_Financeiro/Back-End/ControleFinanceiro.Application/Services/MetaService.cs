using ControleFinanceiro.Application.DTO.Meta;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Application.Services
{
    public class MetaService : IMetaService
    {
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
            var metas = await _metas.ListarAsync(usuarioId);
            _limites.ConferirMetas(metas.Count);

            var meta = new Meta(usuarioId, dto.Nome, dto.Valor, dto.Prazo, _relogio.HojeEmBrasilia());
            meta.InformarGuardado(dto.Guardado ?? 0);
            Posicionar(metas, meta, dto.Posicao ?? metas.Count + 1);
            _metas.Adicionar(meta);
            await SalvarAsync();

            return ParaDTO(meta);
        }

        public async Task<MetaDTO> AlterarAsync(int id, MetaSalvarDTO dto, int usuarioId)
        {
            var metas = await _metas.ListarAsync(usuarioId);
            var meta = Encontrar(metas, id);

            meta.Alterar(dto.Nome, dto.Valor, dto.Prazo, _relogio.HojeEmBrasilia());
            if (dto.Guardado is { } guardado)
                meta.InformarGuardado(guardado);
            if (dto.Posicao is { } posicao)
                Posicionar(metas, meta, posicao);
            await SalvarAsync();

            return ParaDTO(meta);
        }

        public async Task ExcluirAsync(int id, int usuarioId)
        {
            _metas.Excluir(Encontrar(await _metas.ListarAsync(usuarioId), id));
            await SalvarAsync();
        }

        private static Meta Encontrar(List<Meta> metas, int id) =>
            metas.Find(m => m.Id == id) ?? throw new NaoEncontradoException("Meta não encontrada.");

        /// <summary>Põe a meta na posição pedida, contada a partir de 1, e numera todas de novo.</summary>
        private static void Posicionar(List<Meta> metas, Meta meta, int posicao)
        {
            metas.Remove(meta);
            metas.Insert(Math.Clamp(posicao, 1, metas.Count + 1) - 1, meta);
            for (var i = 0; i < metas.Count; i++)
                metas[i].DefinirOrdem(i + 1);
        }

        private async Task SalvarAsync()
        {
            if (!await _metas.SalvarAsync())
                throw new OperacaoInvalidaException("As metas mudaram em outra aba ou aparelho. Atualize a página e tente de novo.");
        }

        private static MetaDTO ParaDTO(Meta meta) => new()
        {
            Id = meta.Id,
            Nome = meta.Nome,
            Valor = meta.Valor,
            Guardado = meta.Guardado,
            Desde = meta.Desde,
            Prazo = meta.Prazo
        };
    }
}
