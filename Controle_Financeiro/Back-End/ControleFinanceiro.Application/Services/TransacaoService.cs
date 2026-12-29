using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Mapping;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Application.Services
{
    public class TransacaoService : ITransacaoService
    {
        private readonly ITransacaoRepository _transacaoRepository;
        private readonly LimitesUsoOpcoes _limites;
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly ICategoriaRepository _categoriaRepository;
        private readonly ICartaoRepository _cartaoRepository;
        private readonly IRecorrenciaService _recorrencias;
        private readonly TimeProvider _relogio;

        public TransacaoService(
            ITransacaoRepository transacaoRepository,
            IUsuarioRepository usuarioRepository,
            ICategoriaRepository categoriaRepository,
            ICartaoRepository cartaoRepository,
            IRecorrenciaService recorrencias,
            LimitesUsoOpcoes limites,
            TimeProvider relogio)
        {
            _relogio = relogio;
            _recorrencias = recorrencias;
            _limites = limites;
            _transacaoRepository = transacaoRepository;
            _usuarioRepository = usuarioRepository;
            _categoriaRepository = categoriaRepository;
            _cartaoRepository = cartaoRepository;
        }


        public async Task<TransacaoConsultarDTO> GetByIdAsync(int id, int userId)
        {
            var transacao = await _transacaoRepository.GetByIdAsync(id);

            if (transacao == null)
                throw new NaoEncontradoException("Transação não encontrada.");

            if (transacao.UsuarioId != userId)
                throw new ForbiddenException("Você não tem acesso a este item.");

            return transacao.ParaDTO();
        }


        public async Task<IEnumerable<TransacaoConsultarDTO>> ListByUserAsync(int userId)
        {
            // O servidor dorme quando ninguém usa, então as recorrentes são lançadas aqui, e não por agendamento.
            await _recorrencias.LancarVencidasAsync(userId);

            var transacoes = await _transacaoRepository.ListByUserAsync(userId);
            return transacoes.Select(x => x.ParaDTO()).ToList();
        }

        public async Task<TransacaoConsultarDTO> AddAsync(TransacaoCriarDTO dto, int userId)
        {
            var usuario = await _usuarioRepository.GetByIdAsync(userId);
            if (usuario == null)
                throw new OperacaoInvalidaException("Não encontramos a sua conta. Saia e entre de novo.");

            var categoria = await _categoriaRepository.GetByIdAsync(dto.CategoriaId);
            if (categoria == null)
                throw new OperacaoInvalidaException("Esta categoria não existe mais. Atualize a página.");

            var cartao = await ObterCartaoAsync(dto.CartaoId, userId);

            _limites.ConferirTransacoes(await _transacaoRepository.ContarAsync(userId));

            var transacao = new Transacao(
                dto.Descricao,
                dto.Valor,
                dto.Tipo,
                categoria,
                usuario, 
                dto.Data,
                cartao,
                dto.Quantidade,
                dto.Devolucao
            );


            await _transacaoRepository.AddAsync(transacao);
            await _transacaoRepository.SaveAsync();

            return transacao.ParaDTO();
        }

        public async Task<TransacoesImportadasDTO> ImportarAsync(TransacoesImportarDTO dto, int userId)
        {
            var linhas = dto.Linhas ?? [];
            if (linhas.Count is 0 or > LimitesUsoOpcoes.LinhasPorImportacao)
                throw new DadoInvalidoException($"Escolha de 1 a {LimitesUsoOpcoes.LinhasPorImportacao} linhas para importar.");

            var usuario = await _usuarioRepository.GetByIdTrackedAsync(userId)
                ?? throw new OperacaoInvalidaException("Não encontramos a sua conta. Saia e entre de novo.");

            var identificadores = linhas.Select(l => l.Identificador).ToHashSet();
            var importados = await _transacaoRepository.ListarImportadosAsync(userId, identificadores);
            var novas = linhas
                .DistinctBy(l => l.Identificador)
                .ExceptBy(importados, l => l.Identificador)
                .ToList();

            if (novas.Count > 0)
            {
                _limites.ConferirImportacao(await _transacaoRepository.ContarAsync(userId), novas.Count);
                await _transacaoRepository.ImportarAsync(await MontarImportacaoAsync(novas, usuario));
            }

            return new TransacoesImportadasDTO { Importadas = novas.Count, Repetidas = linhas.Count - novas.Count };
        }

        private async Task<List<Transacao>> MontarImportacaoAsync(List<LinhaImportarDTO> linhas, Usuario usuario)
        {
            // Muitas linhas usam as mesmas categorias e cartões: cada um é buscado uma vez só.
            var categorias = new Dictionary<int, Categoria>();
            foreach (var id in linhas.Select(l => l.CategoriaId).Distinct())
                categorias[id] = await _categoriaRepository.GetByIdAsync(id)
                    ?? throw new OperacaoInvalidaException("Esta categoria não existe mais. Atualize a página.");

            var cartoes = new Dictionary<int, Cartao?>();
            foreach (var id in linhas.Select(l => l.CartaoId).OfType<int>().Distinct())
                cartoes[id] = await ObterCartaoAsync(id, usuario.Id);

            var hoje = _relogio.HojeEmBrasilia();
            var transacoes = new List<Transacao>();
            foreach (var linha in linhas)
            {
                try
                {
                    DomainExceptionValidation.When(linha.Data > hoje, "A data da transação não pode ser futura.");
                    transacoes.Add(Transacao.DoExtrato(
                        linha.Identificador, linha.Descricao, linha.Valor, linha.Tipo, categorias[linha.CategoriaId],
                        usuario, linha.Data, linha.CartaoId is { } cartaoId ? cartoes[cartaoId] : null, linha.Devolucao));
                }
                catch (DomainExceptionValidation ex)
                {
                    // Sem o nome da linha, a pessoa não saberia qual corrigir entre centenas.
                    throw new DomainExceptionValidation($"Linha \"{linha.Descricao}\": {ex.Message}");
                }
            }
            return transacoes;
        }

        public async Task<TransacaoConsultarDTO> UpdateAsync(int id, TransacaoAtualizarDTO dto, int userId)
        {
            var transacao = await _transacaoRepository.GetByIdAsync(id);
            if (transacao == null)
                throw new NaoEncontradoException("Transação não encontrada.");

            if (transacao.UsuarioId != userId)
                throw new ForbiddenException("Você não tem acesso a este item.");

            var categoria = await _categoriaRepository.GetByIdAsync(dto.CategoriaId);
            if (categoria == null)
                throw new OperacaoInvalidaException("Esta categoria não existe mais. Atualize a página.");

            if (dto.Valor <= 0)
                throw new OperacaoInvalidaException("Valor deve ser maior que zero.");

            var cartao = await ObterCartaoAsync(dto.CartaoId, userId);

            transacao.Update(
                dto.Descricao,
                dto.Valor,
                dto.Tipo,
                categoria,
                transacao.Usuario,
                dto.Data,
                cartao,
                dto.Quantidade,
                dto.Devolucao
            );

            await _transacaoRepository.SaveAsync();

            return transacao.ParaDTO();
        }

        public async Task DeleteAsync(int id, int userId)
        {
            var transacao = await _transacaoRepository.GetByIdAsync(id);
            if (transacao == null)
                throw new NaoEncontradoException("Transação não encontrada.");

            if (transacao.UsuarioId != userId)
                throw new ForbiddenException("Você não tem acesso a este item.");

            await _transacaoRepository.DeleteAsync(transacao);
            await _transacaoRepository.SaveAsync();
        }

        public async Task ExcluirVariasAsync(TransacoesExcluirDTO dto, int userId)
        {
            var transacoes = await ObterDaContaAsync(dto.Ids, userId);

            // Uma gravação só: ou todas saem, ou nenhuma.
            await _transacaoRepository.DeleteRangeAsync(transacoes);
            await _transacaoRepository.SaveAsync();
        }

        public async Task TrocarCategoriaAsync(TransacoesTrocarCategoriaDTO dto, int userId)
        {
            var transacoes = await ObterDaContaAsync(dto.Ids, userId);

            var categoria = await _categoriaRepository.GetByIdAsync(dto.CategoriaId)
                ?? throw new OperacaoInvalidaException("Esta categoria não existe mais. Atualize a página.");

            // O Update confere se a categoria é do tipo de cada transação; uma recusa barra todas antes de gravar.
            foreach (var transacao in transacoes)
                // A quantidade fica só se a categoria nova ainda aceita, como de "Vendas" para outra receita.
                transacao.Update(transacao.Descricao, transacao.Valor, transacao.Tipo, categoria, transacao.Usuario, transacao.Data, transacao.Cartao,
                    Transacao.AceitaQuantidade(transacao.Tipo, categoria) ? transacao.Quantidade : null, transacao.Devolucao);

            await _transacaoRepository.SaveAsync();
        }

        /// <summary>As transações pedidas, todas desta conta. Uma de outra conta ou que não existe mais recusa o pedido inteiro.</summary>
        private async Task<List<Transacao>> ObterDaContaAsync(List<int>? ids, int userId)
        {
            var pedidos = (ids ?? []).Distinct().ToList();
            if (pedidos.Count is 0 or > LimitesUsoOpcoes.TransacoesPorLote)
                throw new DadoInvalidoException($"Escolha de 1 a {LimitesUsoOpcoes.TransacoesPorLote} transações.");

            var transacoes = await _transacaoRepository.ListarPorIdsAsync(pedidos);

            if (transacoes.Any(t => t.UsuarioId != userId))
                throw new ForbiddenException("Você não tem acesso a este item.");

            if (transacoes.Count != pedidos.Count)
                throw new NaoEncontradoException("Alguma das transações não existe mais. Atualize a página.");

            return transacoes;
        }

        private async Task<Cartao?> ObterCartaoAsync(int? cartaoId, int userId)
        {
            if (!cartaoId.HasValue)
                return null;

            var cartao = await _cartaoRepository.GetByIdAsync(
                cartaoId.Value,
                userId);

            if (cartao == null)
                throw new OperacaoInvalidaException(
                    "Este cartão não existe mais. Atualize a página.");

            return cartao;
        }

    }
}
