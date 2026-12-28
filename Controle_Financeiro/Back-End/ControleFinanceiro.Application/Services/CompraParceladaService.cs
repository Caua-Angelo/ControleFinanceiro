using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Application.DTO.CompraParcelada;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Application.Services
{
    public class CompraParceladaService : ICompraParceladaService
    {
        private readonly ICompraParceladaRepository _compraRepository;
        private readonly LimitesUsoOpcoes _limites;
        private readonly IUsuarioRepository _usuarioRepository;
        private readonly ICartaoRepository _cartaoRepository;
        private readonly ICategoriaRepository _categoriaRepository;

        public CompraParceladaService(
            ICompraParceladaRepository compraRepository,
            IUsuarioRepository usuarioRepository,
            ICartaoRepository cartaoRepository,
            ICategoriaRepository categoriaRepository,
            LimitesUsoOpcoes limites)
        {
            _limites = limites;
            _compraRepository = compraRepository;
            _usuarioRepository = usuarioRepository;
            _cartaoRepository = cartaoRepository;
            _categoriaRepository = categoriaRepository;
        }

        public async Task<CompraParceladaResponseDTO> AddAsync(
            CompraParceladaCriarDTO dto,
            int userId)
        {
            var usuario = await _usuarioRepository.GetByIdAsync(userId);

            if (usuario == null)
                throw new OperacaoInvalidaException("Não encontramos a sua conta. Saia e entre de novo.");

            // Valida os dados da compra antes de consultar cartão e categoria,
            // para que dados inválidos retornem erro de validação (400).
            if (dto.ValorTotal <= 0)
                throw new DadoInvalidoException(
                    "O valor total deve ser maior que zero.");

            if (dto.QuantidadeParcelas < 2 || dto.QuantidadeParcelas > 60)
                throw new DadoInvalidoException(
                    "A quantidade de parcelas deve estar entre 2 e 60.");

            var cartao = await _cartaoRepository.GetByIdAsync(
                dto.CartaoId,
                userId);

            if (cartao == null)
                throw new OperacaoInvalidaException(
                    "Este cartão não existe mais. Atualize a página.");

            var categoria = await _categoriaRepository.GetByIdAsync(dto.CategoriaId);

            if (categoria == null)
                throw new OperacaoInvalidaException(
                    "Esta categoria não existe mais. Atualize a página.");

            _limites.ConferirComprasParceladas(await _compraRepository.ContarAsync(userId));

            var compra = new CompraParcelada(
                dto.Descricao,
                dto.ValorTotal,
                dto.QuantidadeParcelas,
                dto.DataCompra,
                cartao,
                categoria,
                usuario);

            var valorBase = Math.Floor(
                dto.ValorTotal * 100 / dto.QuantidadeParcelas) / 100;

            var centavosRestantes = (int)Math.Round(
                (dto.ValorTotal - valorBase * dto.QuantidadeParcelas) * 100,
                MidpointRounding.AwayFromZero);

            var primeiroVencimento = CalcularPrimeiroVencimento(
                dto.DataCompra,
                cartao.DiaFechamento,
                cartao.DiaVencimento);

            for (var numero = 1; numero <= dto.QuantidadeParcelas; numero++)
            {
                var valorParcela = valorBase +
                    (numero <= centavosRestantes ? 0.01m : 0m);

                var vencimento = primeiroVencimento.AddMonths(numero - 1);

                var parcela = new Parcela(
                    numero,
                    valorParcela,
                    vencimento,
                    compra);

                compra.AdicionarParcela(parcela);
            }

            await _compraRepository.AddAsync(compra);
            await _compraRepository.SaveAsync();

            return MapearResposta(compra);
        }

        public async Task<IEnumerable<CompraParceladaResponseDTO>> ListByUserAsync(
            int userId)
        {
            var compras = await _compraRepository.ListByUserAsync(userId);

            return compras.Select(MapearResposta);
        }

        public async Task<CompraParceladaResponseDTO> GetByIdAsync(
            int id,
            int userId)
        {
            var compra = await _compraRepository.GetByIdAsync(id);

            if (compra == null)
                throw new NaoEncontradoException(
                    "Compra parcelada não encontrada.");

            if (compra.UsuarioId != userId)
                throw new ForbiddenException("Você não tem acesso a este item.");

            return MapearResposta(compra);
        }

        public async Task MarcarParcelaComoPagaAsync(
            int parcelaId,
            int usuarioId)
        {
            var parcela = await _compraRepository.GetParcelaByIdAsync(parcelaId);

            if (parcela is null)
                throw new NaoEncontradoException("Parcela não encontrada.");

            if (parcela.CompraParcelada.UsuarioId != usuarioId)
                throw new ForbiddenException(
                    "Você não tem acesso a este item.");

            parcela.MarcarComoPaga();

            await _compraRepository.SaveAsync();
        }

        public async Task ReabrirParcelaAsync(
            int parcelaId,
            int usuarioId)
        {
            var parcela = await _compraRepository.GetParcelaByIdAsync(parcelaId);

            if (parcela is null)
                throw new NaoEncontradoException("Parcela não encontrada.");

            if (parcela.CompraParcelada.UsuarioId != usuarioId)
                throw new ForbiddenException(
                    "Você não tem acesso a este item.");

            parcela.Reabrir();

            await _compraRepository.SaveAsync();
        }

        public async Task<CompraParceladaResponseDTO> UpdateAsync(
            int id,
            CompraParceladaAtualizarDTO dto,
            int userId)
        {
            var compra = await _compraRepository.GetByIdAsync(id);

            if (compra is null)
                throw new NaoEncontradoException(
                    "Compra parcelada não encontrada.");

            if (compra.UsuarioId != userId)
                throw new ForbiddenException("Você não tem acesso a este item.");

            var temParcelaPaga = compra.Parcelas.Any(p => p.Paga);

            if (temParcelaPaga &&
                (dto.ValorTotal != compra.ValorTotal ||
                 dto.QuantidadeParcelas != compra.QuantidadeParcelas ||
                 dto.DataCompra != compra.DataCompra ||
                 dto.CartaoId != compra.CartaoId))
                throw new OperacaoInvalidaException(
                    "Numa compra com parcelas pagas, só dá para mudar a descrição e a categoria.");

            var cartao = await _cartaoRepository.GetByIdAsync(
                dto.CartaoId,
                userId);

            if (cartao is null)
                throw new OperacaoInvalidaException(
                    "Este cartão não existe mais. Atualize a página.");

            var categoria = await _categoriaRepository.GetByIdAsync(dto.CategoriaId);

            if (categoria is null)
                throw new OperacaoInvalidaException(
                    "Esta categoria não existe mais. Atualize a página.");

            if (temParcelaPaga)
            {
                compra.AtualizarIdentificacao(dto.Descricao, categoria);
                await _compraRepository.SaveAsync();

                return MapearResposta(compra);
            }

            compra.Atualizar(
                dto.Descricao,
                dto.ValorTotal,
                dto.QuantidadeParcelas,
                dto.DataCompra,
                cartao,
                categoria);

            await _compraRepository.RemoverParcelasAsync(
                compra.Parcelas.ToList());

            compra.Parcelas.Clear();

            var valorBase = Math.Floor(
                dto.ValorTotal * 100 / dto.QuantidadeParcelas) / 100;

            var centavosRestantes = (int)Math.Round(
                (dto.ValorTotal - valorBase * dto.QuantidadeParcelas) * 100,
                MidpointRounding.AwayFromZero);

            var primeiroVencimento = CalcularPrimeiroVencimento(
                dto.DataCompra,
                cartao.DiaFechamento,
                cartao.DiaVencimento);

            for (var numero = 1; numero <= dto.QuantidadeParcelas; numero++)
            {
                var valorParcela = valorBase +
                    (numero <= centavosRestantes ? 0.01m : 0m);

                var vencimento = primeiroVencimento.AddMonths(numero - 1);

                compra.AdicionarParcela(new Parcela(
                    numero,
                    valorParcela,
                    vencimento,
                    compra));
            }

            await _compraRepository.SaveAsync();

            return MapearResposta(compra);
        }

        public async Task DeleteAsync(int id, int userId)
        {
            var compra = await _compraRepository.GetByIdAsync(id);

            if (compra == null)
                throw new NaoEncontradoException(
                    "Compra parcelada não encontrada.");

            if (compra.UsuarioId != userId)
                throw new ForbiddenException("Você não tem acesso a este item.");

            await _compraRepository.DeleteAsync(compra);
            await _compraRepository.SaveAsync();
        }

        private static DateOnly CalcularPrimeiroVencimento(
            DateOnly dataCompra,
            int diaFechamento,
            int diaVencimento)
        {
            var mesFatura = dataCompra;

            if (dataCompra.Day >= diaFechamento)
                mesFatura = dataCompra.AddMonths(1);

            var dataFatura = CriarDataNoMes(
                mesFatura.Year,
                mesFatura.Month,
                diaVencimento);

            if (dataFatura <= dataCompra)
            {
                var mesSeguinte = mesFatura.AddMonths(1);

                dataFatura = CriarDataNoMes(
                    mesSeguinte.Year,
                    mesSeguinte.Month,
                    diaVencimento);
            }

            return dataFatura;
        }

        private static DateOnly CriarDataNoMes(
            int ano,
            int mes,
            int dia)
        {
            var ultimoDia = DateTime.DaysInMonth(ano, mes);

            return new DateOnly(
                ano,
                mes,
                Math.Min(dia, ultimoDia));
        }

        private static CompraParceladaResponseDTO MapearResposta(
            CompraParcelada compra)
        {
            return new CompraParceladaResponseDTO
            {
                Id = compra.Id,
                Descricao = compra.Descricao,
                ValorTotal = compra.ValorTotal,
                QuantidadeParcelas = compra.QuantidadeParcelas,
                DataCompra = compra.DataCompra,
                CartaoId = compra.CartaoId,
                CategoriaId = compra.CategoriaId,

                Parcelas = compra.Parcelas
                    .OrderBy(p => p.Numero)
                    .Select(p => new ParcelaResponseDTO
                    {
                        Id = p.Id,
                        Numero = p.Numero,
                        Valor = p.Valor,
                        DataVencimento = p.DataVencimento,
                        Paga = p.Paga
                    })
                    .ToList()
            };
        }
    }
}
