namespace ControleFinanceiro.Domain.Validation;

// Erros que o próprio sistema lança, com mensagem escrita para o usuário. A API só mostra a mensagem destes.
// Os tipos comuns do .NET também são lançados pelo framework, com texto técnico, e viram "Algo deu errado do nosso lado.".

/// <summary>Recurso que não existe (404).</summary>
public class NaoEncontradoException(string mensagem) : KeyNotFoundException(mensagem);

/// <summary>Login recusado (401).</summary>
public class NaoAutorizadoException(string mensagem) : UnauthorizedAccessException(mensagem);

/// <summary>Dado inválido no pedido (400).</summary>
public class DadoInvalidoException(string mensagem) : ArgumentException(mensagem);

/// <summary>Operação que as regras do sistema não permitem (409).</summary>
public class OperacaoInvalidaException(string mensagem, Exception? causa = null)
    : InvalidOperationException(mensagem, causa);
