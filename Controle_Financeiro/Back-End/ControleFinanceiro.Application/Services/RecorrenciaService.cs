using ControleFinanceiro.Application.DTO.Recorrencia;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using Microsoft.Extensions.Logging;

namespace ControleFinanceiro.Application.Services
{
    public class RecorrenciaService : IRecorrenciaService
    {
        // O servidor roda em UTC. Sem isto, o lançamento entraria às 21h da véspera.
        // O Brasil não tem horário de verão desde 2019.
        private static readonly TimeSpan Brasilia = TimeSpan.FromHours(-3);

        private readonly IRecorrenciaRepository _recorrencias;
        private readonly ITransacaoRepository _transacoes;
        private readonly IUsuarioRepository _usuarios;
        private readonly ICategoriaRepository _categorias;
        private readonly ICartaoRepository _cartoes;
        private readonly LimitesUsoOpcoes _limites;
        private readonly TimeProvider _relogio;
        private readonly ILogger<RecorrenciaService> _logger;

        public RecorrenciaService(
            IRecorrenciaRepository recorrencias,
            ITransacaoRepository transacoes,
            IUsuarioRepository usuarios,
            ICategoriaRepository categorias,
            ICartaoRepository cartoes,
            LimitesUsoOpcoes limites,
            TimeProvider relogio,
            ILogger<RecorrenciaService> logger)
        {
            _recorrencias = recorrencias;
            _transacoes = transacoes;
            _usuarios = usuarios;
            _categorias = categorias;
            _cartoes = cartoes;
            _limites = limites;
            _relogio = relogio;
            _logger = logger;
        }

        private DateOnly Hoje => DateOnly.FromDateTime(_relogio.GetUtcNow().ToOffset(Brasilia).DateTime);

        public async Task<IEnumerable<RecorrenciaConsultarDTO>> ListarAsync(int userId) =>
            (await _recorrencias.ListarAsync(userId))
                .OrderBy(r => r.Encerrada ? 2 : r.Pausada ? 1 : 0)
                .ThenBy(r => r.ProximaData)
                .ThenBy(r => r.Id)
                .Select(ParaDTO)
                .ToList();

        public async Task<RecorrenciaConsultarDTO> CriarAsync(RecorrenciaCriarDTO dto, int userId)
        {
            var usuario = await _usuarios.GetByIdTrackedAsync(userId)
                ?? throw new OperacaoInvalidaException("Usuário não encontrado.");
            var categoria = await ObterCategoriaAsync(dto.CategoriaId, userId);
            var cartao = await ObterCartaoAsync(dto.CartaoId, userId);

            _limites.ConferirRecorrencias(await _recorrencias.ContarAsync(userId));

            var recorrencia = new Recorrencia(
                dto.Descricao, dto.Valor, dto.Tipo, categoria, usuario, dto.Data, Hoje, dto.MesFinal, cartao);
            _recorrencias.Adicionar(recorrencia);
            await PrepararLancamentosAsync(recorrencia);
            await _recorrencias.SalvarAsync();

            return ParaDTO(recorrencia);
        }

        public async Task<RecorrenciaConsultarDTO> AtualizarAsync(int id, RecorrenciaAtualizarDTO dto, int userId)
        {
            var recorrencia = await ObterAsync(id, userId);
            var categoria = await ObterCategoriaAsync(dto.CategoriaId, userId);
            var cartao = await ObterCartaoAsync(dto.CartaoId, userId);

            recorrencia.Atualizar(dto.Descricao, dto.Valor, categoria, cartao, dto.DiaDoMes, dto.MesFinal, Hoje);
            await _recorrencias.SalvarAsync();

            return ParaDTO(recorrencia);
        }

        public async Task<RecorrenciaConsultarDTO> PausarAsync(int id, int userId)
        {
            var recorrencia = await ObterAsync(id, userId);
            recorrencia.Pausar();
            await _recorrencias.SalvarAsync();
            return ParaDTO(recorrencia);
        }

        public async Task<RecorrenciaConsultarDTO> RetomarAsync(int id, int userId)
        {
            var recorrencia = await ObterAsync(id, userId);
            recorrencia.Retomar(Hoje);
            await _recorrencias.SalvarAsync();
            return ParaDTO(recorrencia);
        }

        public async Task ExcluirAsync(int id, int userId)
        {
            _recorrencias.Excluir(await ObterAsync(id, userId));
            await _recorrencias.SalvarAsync();
        }

        public async Task LancarVencidasAsync(int userId)
        {
            List<int> vencidas;
            try
            {
                vencidas = await _recorrencias.ListarVencidasAsync(userId, Hoje);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                _logger.LogError(ex, "Falha ao procurar recorrências vencidas da conta {Conta}.", userId);
                return;
            }

            // Uma de cada vez, para o problema de uma não impedir as outras.
            foreach (var id in vencidas)
            {
                try
                {
                    var recorrencia = await _recorrencias.BuscarAsync(id);
                    if (recorrencia is null || !await PrepararLancamentosAsync(recorrencia))
                        continue;

                    if (!await _recorrencias.SalvarLancamentosAsync())
                        _recorrencias.Descartar();
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    _logger.LogError(ex, "Falha ao lançar a recorrência {Recorrencia}.", id);
                    _recorrencias.Descartar();
                }
            }
        }

        /// <summary>Monta as transações vencidas, sem gravar. Devolve falso quando não há nenhuma.</summary>
        private async Task<bool> PrepararLancamentosAsync(Recorrencia recorrencia)
        {
            var transacoes = recorrencia.LancarVencidas(Hoje);
            if (transacoes.Count == 0)
                return false;

            _limites.ConferirTransacoes(await _transacoes.ContarAsync(recorrencia.UsuarioId) + transacoes.Count - 1);
            _recorrencias.Adicionar(transacoes);
            return true;
        }

        private async Task<Recorrencia> ObterAsync(int id, int userId)
        {
            var recorrencia = await _recorrencias.BuscarAsync(id)
                ?? throw new NaoEncontradoException("Lançamento recorrente não encontrado.");

            if (recorrencia.UsuarioId != userId)
                throw new ForbiddenException("Acesso negado.");

            return recorrencia;
        }

        private async Task<Categoria> ObterCategoriaAsync(int categoriaId, int userId) =>
            await _categorias.GetByIdAsync(categoriaId, userId)
                ?? throw new OperacaoInvalidaException("Categoria não encontrada.");

        private async Task<Cartao?> ObterCartaoAsync(int? cartaoId, int userId)
        {
            if (cartaoId is not { } id)
                return null;

            return await _cartoes.GetByIdAsync(id, userId)
                ?? throw new OperacaoInvalidaException("Cartão não encontrado para este usuário.");
        }

        private static RecorrenciaConsultarDTO ParaDTO(Recorrencia r) => new()
        {
            Id = r.Id,
            Descricao = r.Descricao,
            Valor = r.Valor,
            Tipo = r.Tipo,
            CategoriaId = r.CategoriaId,
            CategoriaDescricao = r.Categoria.Descricao,
            CartaoId = r.CartaoId,
            CartaoNome = r.Cartao?.Nome,
            DiaDoMes = r.DiaDoMes,
            ProximaData = r.ProximaData,
            MesFinal = r.MesFinal,
            Situacao = r.Encerrada ? "encerrada" : r.Pausada ? "pausada" : "ativa"
        };
    }
}
