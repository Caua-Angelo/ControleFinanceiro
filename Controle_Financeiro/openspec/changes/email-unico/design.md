# Design

## Context

- `Usuario` já grava o e-mail com `Trim` e em minúsculas.
- `UsuarioRepository.GetByEmailAsync` compara com `==`, e cadastro e login passam o texto digitado.
- `RecuperacaoSenhaService` normaliza o e-mail por conta própria.

## Goals / Non-Goals

**Goals:**
- Uma regra só para normalizar o e-mail, usada em todos os caminhos.

**Non-Goals:**
- Juntar ou apagar contas repetidas que já existam.
- Criar índice único no banco.
- Tratar pontos ou `+` do Gmail como o mesmo endereço.

## Decisions

1. **A regra fica em `Usuario.NormalizarEmail`**, no domínio, com `Trim` e `ToLowerInvariant`. A recuperação de senha passa a chamar a mesma regra.
2. **A normalização acontece dentro de `GetByEmailAsync`.** Alternativa descartada: normalizar em cada serviço, que deixa o próximo caminho novo esquecer.
3. **A consulta também usa minúsculas na coluna**, para achar contas antigas que tenham sido gravadas com maiúsculas.
4. **Se já houver contas repetidas, vale a mais antiga** (menor `Id`), para o resultado ser sempre o mesmo.

## Risks / Trade-offs

- [Dois cadastros iguais no mesmo instante ainda podem passar] → só o índice único fecha isso. Fica para depois da conferência de repetidos no Supabase.
- [Quem tem duas contas no mesmo e-mail só entra na mais antiga] → conferir os repetidos antes do merge.
- [Minúsculas na coluna impedem o uso de um índice comum] → a tabela é pequena.
