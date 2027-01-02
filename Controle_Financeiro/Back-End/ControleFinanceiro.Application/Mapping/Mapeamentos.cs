using ControleFinanceiro.Application.DTO.Cartao;
using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Application.DTO.Transacao;
using ControleFinanceiro.Application.DTO.Usuario;
using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Application.Mapping
{
    /// <summary>Monta as respostas da API a partir das entidades.</summary>
    internal static class Mapeamentos
    {
        public static UsuarioConsultarDTO ParaDTO(this Usuario usuario) => new()
        {
            Id = usuario.Id,
            Nome = usuario.Nome,
            DataNascimento = usuario.DataNascimento,
            // EmailConfirmado fica com o controller, que já sabe a resposta pelo token.
            Email = usuario.Email,
            TemSenha = usuario.TemSenha,
            Tema = usuario.Tema,
            Moeda = usuario.Moeda,
            MostrarProximaFatura = usuario.MostrarProximaFatura,
            LembreteVencimento = usuario.LembreteVencimento
        };

        public static CategoriaConsultarDTO ParaDTO(this Categoria categoria) => new()
        {
            Id = categoria.Id,
            Descricao = categoria.Descricao,
            Finalidade = categoria.Finalidade
        };

        public static CartaoConsultarDTO ParaDTO(this Cartao cartao) => new()
        {
            Id = cartao.Id,
            Nome = cartao.Nome,
            Imagem = cartao.Imagem,
            DiaFechamento = cartao.DiaFechamento,
            DiaVencimento = cartao.DiaVencimento,
            Limite = cartao.Limite
        };

        public static TransacaoConsultarDTO ParaDTO(this Transacao transacao) => new()
        {
            Id = transacao.Id,
            Descricao = transacao.Descricao,
            Valor = transacao.Valor,
            Tipo = transacao.Tipo,
            UsuarioId = transacao.UsuarioId,
            // A lista de transações não carrega o usuário, para não repetir a mesma conta em cada linha.
            UsuarioNome = transacao.Usuario?.Nome,
            CategoriaId = transacao.CategoriaId,
            CategoriaDescricao = transacao.Categoria.Descricao,
            FinalidadeCategoria = transacao.Categoria.Finalidade,
            Data = transacao.Data,
            CartaoId = transacao.CartaoId,
            CartaoNome = transacao.Cartao?.Nome,
            RecorrenciaId = transacao.RecorrenciaId,
            IdentificadorImportacao = transacao.IdentificadorImportacao,
            Quantidade = transacao.Quantidade,
            Devolucao = transacao.Devolucao
        };
    }
}
